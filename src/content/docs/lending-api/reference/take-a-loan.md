---
title: "Take a Loan"
description: "Borrows against an NFT by taking one or more loan offers, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.emitLoan` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the wallet |

Borrows against an NFT by taking a loan offer. The NFT moves into the loan contract, and the principal, less the origination fee, reaches the borrower in the same transaction. There is no API call for it: the [SDK](https://www.npmjs.com/package/gondi) builds the transaction from the signed offer.

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup), with the borrower's wallet.

## Pick an Offer

```ts
import { OfferStatus, OffersSortField, Ordering } from 'gondi';

const PUDGY_PENGUINS = '0xBd3531dA5CF5857e7CfAA92426877b022e612cf8';
const tokenId = 4632n;

const nftId = await gondi.nftId({ slug: 'pudgypenguins', tokenId });

// Offers on the NFT, its collection and its traits, cheapest APR first.
const { offers } = await gondi.offers({
  limit: 10,
  sortBy: { field: OffersSortField.EffectiveAprBps, order: Ordering.Asc },
  filterBy: { nft: nftId, status: [OfferStatus.Active] },
});
const offer = offers[0];
```

[List Loan Offers](/lending-api/reference/list-offers/) is the same read with more filters. Look at its `availablePrincipalAmount` before taking an offer: when it is under the amount you borrow, the transaction reverts.

## Approve the NFT

Once per collection and loan contract:

```ts
const approval = await gondi.approveNFTForAll({
  nftAddress: PUDGY_PENGUINS,
  standard: 'ERC721',
  to: offer.contractAddress,
});
await approval.waitTxInBlock();
```

## Take the Loan

```ts
const { waitTxInBlock } = await gondi.emitLoan({
  offerExecution: gondi.offerExecutionFromOffers([offer]),
  nftCollateralAddress: PUDGY_PENGUINS,
  tokenId,
  duration: offer.duration,
});
const { loan, loanId } = await waitTxInBlock();
```

| Argument | Type | Description |
| --- | --- | --- |
| `offerExecution` | | The offers to take and how much of each, from `offerExecutionFromOffers(offers, amounts)`. Without `amounts`, all of each offer's `principalAmount` |
| `nftCollateralAddress`, `tokenId` | `Address`, `bigint` | The NFT |
| `duration` | `bigint` | How long to borrow for, in seconds: at most the offer's `duration` |
| `principalReceiver` | `Address` | Where the principal goes (default: the wallet) |
| `expirationTime` | `bigint` | After this Unix time the transaction reverts (default: a day from now) |

The borrower receives the amount less `fee × amount / principalAmount`, and owes the whole amount plus interest. Keep the returned `loan` and `loanId`, which [Repay a Loan](/lending-api/reference/repay-a-loan/) takes; they can also be [read back](/lending-api/reference/repay-a-loan/#load-the-loan) at any time.

## Borrow Less

To borrow part of an offer, pass the amount:

```ts
const offerExecution = gondi.offerExecutionFromOffers([offer], [offer.principalAmount / 2n]);
```

An offer with a `capacity` of `0` is spent after one loan, however little of it was borrowed.

## Combine Offers

One loan can take several offers, each becoming a [tranche](/gondi-v3/loan-offers/#loan-tranches-when-offers-combine). List the most senior first:

```ts
const [senior, junior] = offers;
const offerExecution = gondi.offerExecutionFromOffers([senior, junior]);
```

The transaction reverts unless:

* every offer is in the same currency, on the same contract, and lets the loan run for `duration`;
* the total borrowed, counted up to and including each offer, is within that offer's `principalAmount`;
* each offer's `maxSeniorRepayment` covers the principal and the interest, to the end of the loan, of the ones before it;
* none has `lenderRefinanceDisabled`: those are taken alone.

## Errors

| Error | Cause |
| --- | --- |
| `FlaggedNftError` | The NFT is reported stolen or otherwise flagged; nothing was sent |
| `transfer caller is not owner nor approved`, or the collection's wording of it | The NFT is not in the wallet, or not approved to the loan contract |
| `TRANSFER_FROM_FAILED` | The lender no longer has the funds or the approval: pick another offer |
