---
title: "Renegotiate a Loan"
description: "A special case on HyperEVM and Robinhood Chain: a lender already in a loan proposes new terms for it, and the borrower accepts them, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.makeRefinanceOffer`, `gondi.refinanceFullLoan` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the wallet |

:::note[A special case]
Use this only on **HyperEVM** and **Robinhood Chain**, and only when the lender **already holds part of the loan**. In every other case, propose new terms with an ordinary [offer on the NFT](/lending-api/reference/make-single-nft-offer/), which the borrower [takes](/lending-api/reference/refinance-a-loan/#as-the-borrower).
:::

A lender already in the loan should only have to fund the difference between the new principal and what they are owed. On Ethereum, GONDI does that with a flash loan when the borrower takes the offer. That flow is not available on HyperEVM or Robinhood Chain, so there the lender signs a proposal on the loan itself, without gas, and the borrower accepts it in a transaction. The terms can be better or worse for the borrower, as in any [renegotiation](/gondi-v3/renegotiations/).

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup), with the loan's chain (`999` for HyperEVM, `4663` for Robinhood Chain) instead of `mainnet`, and `loadLoan` from [Repay a Loan](/lending-api/reference/repay-a-loan/#load-the-loan).

## Propose New Terms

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

## Find the Proposals on a Loan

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

## Accept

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
| `Loan is not active`, `Offer has expired` | Refused when the proposal is saved |
| `TrancheCannotBeRefinancedError` | The loan, or one of its tranches, is too new: it is in its first [lock-up](/gondi-v3/refinancing/#refinancing-lock-ups) |
