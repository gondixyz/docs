---
title: "API Reference"
description: "Every operation of the GONDI API, for trading and lending: what it does, its arguments, a sample request and response, and a Try it box for the public reads."
---

One page per operation of the GONDI API. [Getting Started](/developers/getting-started/) and the guides explain the flows; these pages are the reference.

| | |
| --- | --- |
| Endpoint | `POST https://api.gondi.xyz/graphql`, GraphQL. Introspection is enabled. |
| Explorer | [GraphiQL](https://api.gondi.xyz/graphql): browse the schema and run queries in your browser. |
| Sign-in | None for reads. Publishing, cancelling and filling orders, and making loan offers, need `Authorization: Bearer <token>`, from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/). |
| Amounts | Strings in the currency's smallest unit: 1 WETH is `"1000000000000000000"`. |
| Times | Unix seconds in orders and offers; ISO 8601 dates in a loan. |

Pages for the API have a curl example, and pages for loan transactions an SDK one. Pages with a public read also have a **Try it** box that runs the request from your browser. Errors and rate limits are under [Errors & Limits](/developers/errors-and-limits/).

## Authentication

| Page | Field | What it does |
| --- | --- | --- |
| [Generate Sign-In Nonce](/developers/api-reference/generate-sign-in-nonce/) | `generateSignInNonce` | Returns a one-time nonce for a wallet, the first step of [Signing In](/developers/getting-started/#signing-in). |
| [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) | `signInWithEthereum` | Exchanges a signed [Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361) message for a session token. |

## Collections and NFTs

| Page | Field | What it does |
| --- | --- | --- |
| [Get Collection](/developers/api-reference/get-collection-by-slug/) | `getCollectionBySlug` | A collection by its slug, the last part of its gondi.xyz URL. |
| [List Collections](/developers/api-reference/list-collections/) | `listCollections` | The collections GONDI supports, with their floor and best bid, one page at a time. |
| [Get NFT by Slug and Token](/developers/api-reference/get-nft-by-slug-and-token-id/) | `getNftBySlugAndTokenId` | An NFT by its collection's slug and its token id. |
| [List NFTs](/developers/api-reference/list-nfts/) | `listNfts` | NFTs, filtered by owner, collection, traits and more. |
| [List Traits](/developers/api-reference/list-traits/) | `listCollectionTraitValues` | A collection's traits and their ids, for trait bids and trait loan offers. |

## Trading

The [Trading API overview](/trading-api/) explains how orders work.

### Order Book

| Page | Field | What it does |
| --- | --- | --- |
| [List Orders](/trading-api/reference/list-orders/) | `listOrdersV2` | The order book: GONDI's bids and listings, filtered and sorted. |
| [Live Updates](/trading-api/live-updates/) | `activityUpdates` | Subscribe to new bids, listings and sales over a WebSocket. |
| [Order Updates](/trading-api/order-updates/) | `nativeOrderUpdates` | Subscribe to GONDI's orders as they are created, become unavailable, come back, are cancelled or are filled. |

### Publishing Orders

| Page | Field | What it does |
| --- | --- | --- |
| [List or Bid on an NFT](/trading-api/reference/publish-order-for-nft/) | `publishOrderForNft` | Publishes a listing (`isAsk: true`) or a bid (`isAsk: false`) on one NFT. |
| [Bid on a Collection](/trading-api/reference/publish-order-for-collection/) | `publishOrderForCollection` | Publishes a bid that any NFT of an ERC-721 collection can fill, up to `maxExecutions` times, one NFT per fill. |
| [Bid on Traits](/trading-api/reference/publish-order-for-trait/) | `publishOrderForTrait` | Publishes a bid that any NFT carrying every trait in `traitIds` can fill. |
| [Bid on a Set of NFTs](/trading-api/reference/publish-order-for-nft-set/) | `publishOrderForNftSet` | Publishes a bid that any NFT of a handpicked set of one ERC-721 collection can fill, up to `maxExecutions` times, one NFT per fill. |
| [Bulk Listings and Bids](/trading-api/reference/publish-bulk-orders-for-nfts/) | `publishBulkOrdersForNfts` | Publishes many single-NFT listings or bids with one signature, a Seaport bulk order. |

### Fills

| Page | Field | What it does |
| --- | --- | --- |
| [Get Sale Calldata](/trading-api/reference/get-order-sale-calldata/) | `getOrderSaleCalldata` | The transaction that fills an order: buys a listing, or sells an NFT into a bid. |

### Cancelling

| Page | Field | What it does |
| --- | --- | --- |
| [Cancel Orders](/trading-api/reference/cancel-trade-orders/) | `cancelTradeOrders` | Cancels the signed-in wallet's orders. |
| [Get Cancel Calldata](/trading-api/reference/get-cancel-orders-calldata/) | `getCancelOrdersCalldata` | The Seaport transaction that cancels the maker's orders onchain, whether or not they could be cancelled without one. |
| [Hide a Bid](/trading-api/reference/hide-order/) | `hideOrder` | Takes one of the signed-in wallet's bids off GONDI's order book without cancelling it: the signed order stays valid. |
| [Show a Bid](/trading-api/reference/show-order/) | `showOrder` | Puts a bid hidden with [Hide a Bid](/trading-api/reference/hide-order/) back on the order book. |

## Lending

The [Lending API overview](/lending-api/) explains how offers and loans fit together, and their ids.

### Making Offers

| Page | Field | What it does |
| --- | --- | --- |
| [Make a Collection Offer](/lending-api/reference/make-collection-offer/) | `generateCollectionOfferToBeSigned`, `saveSignedCollectionOffer` | Offers a loan on any NFT of a collection. |
| [Make an NFT Offer](/lending-api/reference/make-single-nft-offer/) | `generateSingleNftOfferToBeSigned`, `saveSignedSingleNftOffer` | Offers a loan on one NFT. |
| [Make a Trait Offer](/lending-api/reference/make-trait-offer/) | `generateTraitOfferToBeSigned`, `saveSignedTraitOffer` | Offers a loan on any NFT with given traits. |
| [Hide or Cancel an Offer](/lending-api/reference/hide-offer/) | `hideOffer`, `hideOffers`, `showOffer` | Withdraws an offer. |

### Borrowing and Loans

These are transactions, which the SDK builds and the wallet sends.

| Page | SDK call | What it does |
| --- | --- | --- |
| [Take a Loan](/lending-api/reference/take-a-loan/) | `emitLoan` | Borrows against an NFT by taking loan offers. |
| [Repay a Loan](/lending-api/reference/repay-a-loan/) | `repayLoan` | Repays the loan and gets the NFT back. |
| [Renegotiate a Loan](/lending-api/reference/renegotiate-a-loan/) | `refinanceFromOffers` | The borrower swaps a running loan for new offers. |
| [Refinance a Loan](/lending-api/reference/refinance-a-loan/) | `refinanceFullLoan` | A lender takes over a running loan at better terms. |

### Reading the Market

| Page | Field | What it does |
| --- | --- | --- |
| [List Loan Offers](/lending-api/reference/list-offers/) | `listOffers` | The loan offers, filtered by NFT, collection, status, terms and more. |
| [Get Offer Steps](/lending-api/reference/get-collection-offer-steps/) | `getCollectionOfferSteps` | The steps a collection's offers must move in. |
| [List Loans](/lending-api/reference/list-loans/) | `listLoans` | The loans, filtered by collection, NFT, borrower and status. |
| [Get Loan](/lending-api/reference/get-loan-by-id/) | `getLoanById` | One loan, with its tranches and what repaying it costs now. |
| [Get Market Pulse](/lending-api/reference/get-lending-market-pulse/) | `getLendingMarketPulse` | The lending market's principal, interest and effective APR. |
| [Get Top Lenders](/lending-api/reference/get-top-lenders/) | `getTopLenders` | Lenders ranked by principal, earnings, default rate or APR. |
