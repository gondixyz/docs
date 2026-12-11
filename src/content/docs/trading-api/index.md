---
title: "Trading API"
description: "Bid, list, buy and sell NFTs on GONDI from a script: the API's trading operations, one page each, with sample requests and responses."
---

One page per trading operation of GONDI's API. The guides explain the flows, starting with [Placing Bids](/trading-api/placing-bids/) and [Listing & Buying](/trading-api/listing-and-buying/); these pages are the reference.

The endpoint, signing in and the units are the same for the whole API: see the [API Reference](/developers/api-reference/).

## How Trading Fits Together

1. The maker signs an **order**: a bid or a listing. Signing costs no gas, and the currency or NFT stays in the maker's wallet, which [approves it](/developers/getting-started/#approvals) once.
2. Another wallet **fills** it in a transaction: it buys the listing, or sells an NFT into the bid.
3. Until it is filled or expires, the maker can **cancel** it. Most bids cancel without gas, and listings cancel onchain: see [Cancelling Orders](/trading-api/cancelling-orders/).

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
| [Bid on a Set of NFTs](/trading-api/reference/publish-order-for-nft-set/) | `publishOrderForNftSet` | Publishes a bid that any NFT of a handpicked set of one ERC-721 collection can fill, up to `maxExecutions` times, one NFT per fill. |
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

## Errors and Limits

See [Errors & Limits](/developers/errors-and-limits/).
