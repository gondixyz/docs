---
title: "Refinance a Loan"
description: "Moves a running loan to other offers as its borrower, or takes it over as a lender, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.refinanceFromOffers`, `gondi.refinanceFullLoan`, `gondi.makeRefinanceOffer` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the wallet |

Two different things go by refinancing:

| Who sends it | What happens | SDK call |
| --- | --- | --- |
| The borrower | Swaps the loan for one from [loan offers](/lending-api/reference/list-offers/), without taking the NFT out | `refinanceFromOffers` |
| A lender | [Takes over the loan](/gondi-v3/refinancing/) at a better APR, without asking the borrower | `refinanceFullLoan` |

The borrower's swap is what the GONDI app calls a [renegotiation](/gondi-v3/renegotiations/): any offer will do, better or worse, and like any renegotiation it resets the loan's [lock-ups](/gondi-v3/refinancing/#refinancing-lock-ups). Only the lender's takeover is a [refinance](/gondi-v3/refinancing/).

A lender who wants to propose new terms for a running loan makes an ordinary [offer on its NFT](/lending-api/reference/make-single-nft-offer/), which the borrower takes as below. The exception is a lender who already holds part of a loan on HyperEVM or Robinhood Chain: see [Special Case: Other Chains](#special-case-other-chains).

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup) and `loadLoan` from [Repay a Loan](/lending-api/reference/repay-a-loan/#load-the-loan).

## As the Borrower

Pick an offer the NFT can take as in [Take a Loan](/lending-api/reference/take-a-loan/#pick-an-offer), in the loan's currency and on its contract: `contractAddresses` keeps to the latter.

```ts
import { OfferStatus, OffersSortField, Ordering } from 'gondi';

const { loan, loanId, repayment } = await loadLoan('0xf41b389e0c1950dc0b16c9498eae77131cc08a56.52622');
const nftId = await gondi.nftId({
  contractAddress: loan.nftCollateralAddress,
  tokenId: loan.nftCollateralTokenId,
});

const { offers } = await gondi.offers({
  limit: 50,
  sortBy: { field: OffersSortField.EffectiveAprBps, order: Ordering.Asc },
  filterBy: {
    nft: nftId,
    status: [OfferStatus.Active],
    contractAddresses: [loan.contractAddress],
  },
});
const offer = offers.find(
  ({ principalAddress }) => principalAddress.toLowerCase() === loan.principalAddress.toLowerCase(),
);
if (!offer) throw new Error('No offer in the currency of the loan');

// The old loan is repaid from the wallet, right after the new principal reaches it.
const spending = {
  tokenAddress: loan.principalAddress,
  amount: (repayment * 101n) / 100n,
  to: loan.contractAddress,
};
if (!(await gondi.isApprovedToken(spending))) {
  const approval = await gondi.approveToken(spending);
  await approval.waitTxInBlock();
}

const { waitTxInBlock } = await gondi.refinanceFromOffers({
  loan,
  loanId,
  executionData: {
    offerExecution: gondi.offerExecutionFromOffers([offer]),
    nftCollateralAddress: loan.nftCollateralAddress,
    tokenId: loan.nftCollateralTokenId,
    duration: offer.duration,
  },
});
const { loan: newLoan, loanId: newLoanId } = await waitTxInBlock();
```

The wallet needs whatever `repayment` exceeds the new principal, less its origination fee, by. The NFT stays in the contract throughout.

## As a Lender

The contract accepts a takeover only when it is better for the borrower on every count:

* an APR at least 10% lower than every tranche's: from 20%, 18% or less;
* at least the same principal, with no origination fee. A higher principal must still cost at least 10% less interest a year;
* an end no earlier than the loan's;
* outside the [lock-ups](/gondi-v3/refinancing/#refinancing-lock-ups), and not a [Private Offer](/gondi-v3/loan-offers/#offer-options)'s loan.

The new lender pays the old lenders their principal and interest, and gets that interest back when the loan is repaid. Approve the currency to the loan contract, for `repayment` and a margin, then:

```ts
const { id, loan, loanId, endTime } = await loadLoan('0xf41b389e0c1950dc0b16c9498eae77131cc08a56.52622');

const lockup = await gondi.getRemainingLockupSeconds({ loan });
if (lockup > 0) throw new Error(`Locked for another ${lockup} seconds`);

const now = BigInt(Math.floor(Date.now() / 1_000));
const lowestAprBps = loan.tranche
  .map(({ aprBps }) => aprBps)
  .reduce((lowest, aprBps) => (aprBps < lowest ? aprBps : lowest));

const offer = await gondi.makeRefinanceOffer({
  contractAddress: loan.contractAddress,
  skipSignature: true, // The lender sends the transaction, so there is nothing to sign.
  renegotiation: {
    loanId: id,
    principalAmount: loan.principalAmount,
    aprBps: (lowestAprBps * 9n) / 10n, // 10% below the lowest of the tranches.
    feeAmount: 0n,
    duration: endTime - now + 3_600n, // To the end of the loan, with an hour's margin.
    expirationTime: now + 3_600n,
    trancheIndex: loan.tranche.map(() => 0n), // The whole loan: one 0n per tranche.
    requiresLiquidation: false,
    strictImprovement: true,
  },
});

const { waitTxInBlock } = await gondi.refinanceFullLoan({ offer, loan, loanId });
const { loanId: newLoanId } = await waitTxInBlock();
```

## Special Case: Other Chains

On **HyperEVM** and **Robinhood Chain**, a lender who **already holds part of the loan** proposes new terms on the loan itself instead of making an ordinary offer.

That lender should only have to fund the difference between the new principal and what they are owed. On Ethereum, GONDI does that with a flash loan when the borrower takes the offer. That flow is not available on these chains, so the lender signs a proposal, without gas, and the borrower accepts it in a transaction. The terms can be better or worse for the borrower.

Set the client's chain to the loan's (`999` for HyperEVM, `4663` for Robinhood Chain) instead of `mainnet`.

### Propose New Terms

With the lender's wallet, which needs that difference and an [approval](/lending-api/#approve-the-currency) of the currency to the loan's contract:

```ts
import { parseUnits } from 'viem';

const DAY = 86_400n;
const { id, loan } = await loadLoan('0x6ad675624ec8320e5806858cd5db101a0b927fd9.90');

const proposal = await gondi.makeRefinanceOffer({
  contractAddress: loan.contractAddress,
  renegotiation: {
    loanId: id, // The loan's id on GONDI, not its onchain loanId.
    principalAmount: parseUnits('5000', 6), // In the loan's currency: 5,000 USDC.
    aprBps: 1_000n, // 10%
    feeAmount: 0n, // Origination fee, in the loan's currency.
    duration: 30n * DAY, // From the moment the borrower accepts.
    expirationTime: BigInt(Math.floor(Date.now() / 1_000)) + DAY, // The proposal is open for a day.
    trancheIndex: loan.tranche.map(() => 0n), // The whole loan: one 0n per tranche.
    requiresLiquidation: false,
    strictImprovement: false,
  },
});
```

`duration` takes the same [values](/gondi-v3/lend-with-an-agent/#offer-rules) as an offer's, and a lender can keep 2 active offers and renegotiations on one NFT for the same duration and currency.

Withdraw it with `gondi.hideRenegotiationOffer({ id, contractAddress })`, or onchain with `gondi.cancelRefinanceOffer({ id, contractAddress })`, `id` being the proposal's `renegotiationId`. As with an offer, hiding leaves the signature valid.

### Find the Proposals on a Loan

`listRenegotiations` lists them, by the loan's `id`:

```graphql
query Renegotiations($loanId: String!) {
  listRenegotiations(loanId: $loanId, statuses: [ACTIVE], isAddNewTranche: false) {
    edges {
      node {
        renegotiationId
        loanId
        lenderAddress
        signerAddress
        principalAmount
        feeAmount
        aprBps
        duration
        expirationTime
        requiresLiquidation
        strictImprovement
        offerHash
        signature
      }
    }
  }
}
```

### Accept

With the borrower's wallet, `node` being one of those:

```ts
const { loan, loanId } = await loadLoan('0x6ad675624ec8320e5806858cd5db101a0b927fd9.90');

const { waitTxInBlock } = await gondi.refinanceFullLoan({
  loan,
  loanId,
  offer: {
    ...node,
    renegotiationId: BigInt(node.renegotiationId),
    loanId: loanId.toString(),
    principalAmount: BigInt(node.principalAmount),
    feeAmount: BigInt(node.feeAmount),
    aprBps: BigInt(node.aprBps),
    duration: BigInt(node.duration),
    expirationTime: BigInt(node.expirationTime),
    trancheIndex: loan.tranche.map(() => 0n), // As the lender signed it.
  },
});
const { loanId: newLoanId } = await waitTxInBlock();
```

The borrower pays the interest accrued so far, plus the difference when the new principal is lower, so approve the currency to the loan contract first, as [for a repayment](/lending-api/reference/repay-a-loan/#approve-the-currency). When the new principal is higher, the borrower receives the difference. [What Borrowers Pay](/gondi-v3/renegotiations/#what-borrowers-pay-when-accepting) has the detail.

The loan restarts with a new onchain `loanId` and runs for `duration` from then. It keeps its `id` on GONDI.

## Errors

| Error | Cause |
| --- | --- |
| `InvalidLoanError` | The loan changed since it was read: load it again |
| `LoanLockedError`, `TrancheCannotBeRefinancedError` | The loan is in a lock-up |
| `Loan is not active`, `Offer has expired` | Refused when a proposal is saved |
| `LenderRefinanceDisabledError` | A lender tried to take over a Private Offer's loan |
| `TRANSFER_FROM_FAILED` | The wallet that pays is short of the currency or of its approval |
