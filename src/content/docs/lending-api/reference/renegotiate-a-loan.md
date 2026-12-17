---
title: "Renegotiate a Loan"
description: "Moves a running loan to new loan offers as its borrower, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.refinanceFromOffers` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the borrower's wallet |

In a [renegotiation](/gondi-v3/renegotiations/), the borrower swaps a running loan for one from [loan offers](/lending-api/reference/list-offers/), without taking the NFT out. Any offer will do, with better or worse terms, and the loan's [lock-ups](/gondi-v3/refinancing/#refinancing-lock-ups) restart. A lender taking over a loan without asking the borrower is a [refinance](/lending-api/reference/refinance-a-loan/).

A lender who wants to propose new terms for a running loan makes an ordinary [offer on its NFT](/lending-api/reference/make-single-nft-offer/), which the borrower takes as below.

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup) and `loadLoan` from [Repay a Loan](/lending-api/reference/repay-a-loan/#load-the-loan).

## Take New Offers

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

## Errors

| Error | Cause |
| --- | --- |
| `InvalidLoanError` | The loan changed since it was read: load it again |
| `InvalidAddressesError` | The offer is in another currency than the loan |
| `TRANSFER_FROM_FAILED` | The lender or the borrower is short of the currency or of its approval |

## Special Case: Other Chains

On HyperEVM and Robinhood Chain, loan offers are not capital efficient: a lender who already holds part of the loan cannot count that principal toward a new offer, and needs the full new amount in their wallet. For these cases, the loan contract has a special renegotiation offer, signed with `gondi.makeRefinanceOffer`, where the lender only funds the difference. The borrower accepts it with `gondi.refinanceFullLoan`.
