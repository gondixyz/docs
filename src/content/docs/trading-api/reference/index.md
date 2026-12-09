---
title: "API Reference"
description: "Every endpoint of the GONDI trading API: what it does, its arguments, a sample request and response, and a Try it box for the public reads."
---

One page per endpoint of the trading API. The guides in this section explain the flows; these pages are the reference.

| | |
| --- | --- |
| Endpoint | `POST https://api.gondi.xyz/graphql`, GraphQL. Introspection is enabled. |
| Sign-in | None for reads. Publishing, cancelling and filling need `Authorization: Bearer <token>`, from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/). |
| Amounts | Strings in the currency's smallest unit: 1 WETH is `"1000000000000000000"`. |
| Times | Unix seconds, as strings. |
| Postman | [Download the collection](/gondi-trading-api.postman_collection.json) with every request below. |

Pages with a public read have a **Try it** box that runs the request from your browser.

## Authentication

| Page | Field | What it does |
| --- | --- | --- |
| [Generate Sign-In Nonce](/trading-api/reference/generate-sign-in-nonce/) | `generateSignInNonce` | Returns a one-time nonce for a wallet, the first step of [Signing In](/trading-api/getting-started/#signing-in). |
| [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/) | `signInWithEthereum` | Exchanges a signed [Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361) message for a session token. |

## Collections and NFTs

| Page | Field | What it does |
| --- | --- | --- |
| [Get Collection](/trading-api/reference/get-collection-by-slug/) | `getCollectionBySlug` | A collection by its slug, the last part of its gondi.xyz URL. |
| [Get Collections by Contract](/trading-api/reference/get-collections-by-contract-address/) | `getCollectionsByContractAddress` | The collections behind a contract address. |
| [List Collections](/trading-api/reference/list-collections/) | `listCollections` | The collections GONDI supports, with their floor and best bid, one page at a time. |
| [Get NFT by Contract and Token](/trading-api/reference/get-nft-by-contract-address-and-token-id/) | `getNftByContractAddressAndTokenId` | An NFT by its contract and token id. |
| [Get NFT by Slug and Token](/trading-api/reference/get-nft-by-slug-and-token-id/) | `getNftBySlugAndTokenId` | An NFT by its collection's slug and its token id, the same NFT `getNftByContractAddressAndTokenId` returns. |
| [List NFTs](/trading-api/reference/list-nfts/) | `listNfts` | NFTs, filtered by owner, collection, traits and more. |

## Order Book

| Page | Field | What it does |
| --- | --- | --- |
| [List Orders](/trading-api/reference/list-orders/) | `listOrdersV2` | The order book: GONDI's bids and listings, filtered and sorted. |

## Publishing Orders

| Page | Field | What it does |
| --- | --- | --- |
| [List or Bid on an NFT](/trading-api/reference/publish-order-for-nft/) | `publishOrderForNft` | Publishes a listing (`isAsk: true`) or a bid (`isAsk: false`) on one NFT. |
| [Bid on a Collection](/trading-api/reference/publish-order-for-collection/) | `publishOrderForCollection` | Publishes a bid that any NFT of an ERC-721 collection can fill, up to `maxExecutions` times, one NFT per fill. |
| [Bid on Traits](/trading-api/reference/publish-order-for-trait/) | `publishOrderForTrait` | Publishes a bid that any NFT carrying every trait in `traitIds` can fill. |
| [Bulk Listings and Bids](/trading-api/reference/publish-bulk-orders-for-nfts/) | `publishBulkOrdersForNfts` | Publishes many single-NFT listings or bids with one signature, a Seaport bulk order. |

## Fills

| Page | Field | What it does |
| --- | --- | --- |
| [Get Sale Calldata](/trading-api/reference/get-order-sale-calldata/) | `getOrderSaleCalldata` | The transaction that fills an order: buys a listing, or sells an NFT into a bid. |

## Cancelling

| Page | Field | What it does |
| --- | --- | --- |
| [Cancel Orders](/trading-api/reference/cancel-trade-orders/) | `cancelTradeOrders` | Cancels the signed-in wallet's orders. |
| [Get Cancel Calldata](/trading-api/reference/get-cancel-orders-calldata/) | `getCancelOrdersCalldata` | The Seaport transaction that cancels the maker's orders onchain, whether or not they could be cancelled without one. |
| [Hide a Bid](/trading-api/reference/hide-order/) | `hideOrder` | Takes one of the signed-in wallet's bids off GONDI's order book without cancelling it: the signed order stays valid. |
| [Show a Bid](/trading-api/reference/show-order/) | `showOrder` | Puts a bid hidden with [Hide a Bid](/trading-api/reference/hide-order/) back on the order book. |
