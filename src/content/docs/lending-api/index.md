---
title: "Lending API"
description: "Lend and borrow on GONDI from a script: the API's lending operations, one page each, with sample requests and responses."
---

One page per lending operation of GONDI's API. [Lend with an AI Agent or Script](/gondi-v3/lend-with-an-agent/) explains how lending works and takes a first offer from start to finish; these pages are the reference.

| | |
| --- | --- |
| Endpoint | `POST https://api.gondi.xyz/graphql`, GraphQL. Introspection is enabled. |
| Sign-in | None for reads, except your own hidden or private offers. The rest need `Authorization: Bearer <token>`, from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/). |
| Amounts | Strings in the currency's smallest unit: 1 WETH is `"1000000000000000000"`, 1 USDC is `"1000000"`. |
| Rates | Basis points: `1000` is 10%. |
| Durations | Seconds: 30 days is `2592000`. |
| Times | Unix seconds in an offer's `expirationTime`; ISO 8601 dates in a loan's `startTime` and `endDate`. |

Every page has a curl example, and pages with a public read a **Try it** box that runs the request from your browser.

## How Lending Fits Together

1. A lender signs an **offer**: up to this principal, at this APR, for up to this long, against one NFT, any NFT of a collection, or any NFT with given traits. Signing costs no gas, and the principal stays in the lender's wallet.
2. The borrower **takes** it in a transaction on the loan contract. The NFT moves into the contract, and the principal, less the origination fee, moves from the lender to the borrower.
3. The borrower **repays** the principal plus the interest accrued so far, in a transaction before the loan is due, and gets the NFT back. If not, the loan [defaults](/gondi-v3/liquidations-buyouts-and-auctions/).

The API holds the offers and answers reads. Loans live onchain: they start, change and end in transactions on the [loan contract](/gondi-v3/protocol-contracts/), not in API calls.

## Ids

| Id | Looks like | What it is |
| --- | --- | --- |
| Offer `id` | `0xf41b…8a56.0x37d8…8441.148077` | Loan contract, lender and `offerId` |
| Offer `offerId` | `148077` | The id inside the signed offer, which hiding and cancelling take |
| Loan `id` | `0xf41b…8a56.52622` | Names the loan on GONDI for its whole life |
| Loan `loanId` | `61699` | The loan's current id on the contract, which transactions take. A refinance or renegotiation gives the loan a new one |
| `collectionId`, `nftId` | `2173`, `1648073` | GONDI's ids, from [Finding Collections, NFTs and Traits](/trading-api/getting-started/#finding-collections-nfts-and-traits) |

## Making Offers

| Page | Field | What it does |
| --- | --- | --- |
| [Make a Collection Offer](/lending-api/reference/make-collection-offer/) | `generateCollectionOfferToBeSigned`, `saveSignedCollectionOffer` | Offers a loan on any NFT of a collection. |
| [Make an NFT Offer](/lending-api/reference/make-single-nft-offer/) | `generateSingleNftOfferToBeSigned`, `saveSignedSingleNftOffer` | Offers a loan on one NFT. |
| [Make a Trait Offer](/lending-api/reference/make-trait-offer/) | `generateTraitOfferToBeSigned`, `saveSignedTraitOffer` | Offers a loan on any NFT with given traits. |
| [Hide or Cancel an Offer](/lending-api/reference/hide-offer/) | `hideOffer`, `hideOffers`, `showOffer` | Withdraws an offer. |

## Borrowing and Loans

These are transactions, which the SDK builds and the wallet sends.

| Page | SDK call | What it does |
| --- | --- | --- |
| [Take a Loan](/lending-api/reference/take-a-loan/) | `emitLoan` | Borrows against an NFT by taking loan offers. |
| [Repay a Loan](/lending-api/reference/repay-a-loan/) | `repayLoan` | Repays the loan and gets the NFT back. |
| [Renegotiate a Loan](/lending-api/reference/renegotiate-a-loan/) | `makeRefinanceOffer`, `refinanceFullLoan` | Changes a loan's terms, with its borrower's agreement. |
| [Refinance a Loan](/lending-api/reference/refinance-a-loan/) | `refinanceFromOffers`, `refinanceFullLoan` | Moves a loan to better terms. |

## SDK Setup

The snippets in this section use the [`gondi`](https://www.npmjs.com/package/gondi) SDK with [viem](https://viem.sh), and share this client:

```bash
bun add gondi viem # With npm: npm install --ignore-scripts gondi viem
```

```ts
import { Gondi } from 'gondi';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

const wallet = createWalletClient({
  account: privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`),
  transport: http(process.env.RPC_URL),
  chain: mainnet,
});
const gondi = new Gondi({ wallet });
```

The client signs in to the API by itself, and checks each transaction against the chain before sending it: one that would revert throws instead.

## Approve the Currency

A lender's principal and a borrower's repayment are pulled from the wallet by the loan contract, so the wallet approves the currency to it first. Once is enough for an unlimited approval; leave `amount` out for one.

```ts
import { parseEther } from 'viem';

const approval = await gondi.approveToken({
  tokenAddress: WETH,
  amount: parseEther('1'),
  to: gondi.offerContractAddress(), // Where this chain's offers are signed for.
});
await approval.waitTxInBlock();
```

`gondi.offerContractAddress({ lenderRefinanceDisabled: true })` is the contract of [Private Offers](/gondi-v3/loan-offers/#offer-options). An existing loan's own contract is its `address`, which can be an older one. Every address is under [Protocol Contracts](/gondi-v3/protocol-contracts/).

## Reading the Market

| Page | Field | What it does |
| --- | --- | --- |
| [List Loan Offers](/lending-api/reference/list-offers/) | `listOffers` | The loan offers, filtered by NFT, collection, status, terms and more. |
| [Get Offer Steps](/lending-api/reference/get-collection-offer-steps/) | `getCollectionOfferSteps` | The steps a collection's offers must move in. |
| [List Loans](/lending-api/reference/list-loans/) | `listLoans` | The loans, filtered by collection, NFT, borrower and status. |
| [Get Loan](/lending-api/reference/get-loan-by-id/) | `getLoanById` | One loan, with its tranches and what repaying it costs now. |
| [Get Market Pulse](/lending-api/reference/get-lending-market-pulse/) | `getLendingMarketPulse` | The lending market's principal, interest and effective APR. |
| [Get Top Lenders](/lending-api/reference/get-top-lenders/) | `getTopLenders` | Lenders ranked by principal, earnings, default rate or APR. |

## Errors and Limits

Errors, rate limits and how to retry work as in the trading API: see [Errors & Limits](/trading-api/errors-and-limits/).
