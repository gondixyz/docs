---
title: "Order Updates"
description: "Follow every public GONDI listing and bid over a WebSocket: when it is created, stops being fillable, comes back, is cancelled or is filled."
---

`nativeOrderUpdates` streams what happens to the public listings and bids on GONDI's own marketplace, from the moment they are created until they are cancelled or filled. Use it to keep a copy of the order book up to date without polling `listOrdersV2`.

| | |
| --- | --- |
| Endpoint | `wss://api.gondi.xyz/graphql` |
| Protocol | [`graphql-transport-ws`](https://github.com/enisdenjo/graphql-ws/blob/master/PROTOCOL.md), as on [Live Updates](/trading-api/live-updates/#connection) |
| Sign-in | Not needed |

For sales, or for orders of other marketplaces, use [Live Updates](/trading-api/live-updates/).

## Changes

Each message carries one order and what happened to it, in `change`:

| `change` | What happened | What to do |
| --- | --- | --- |
| `CREATED` | A listing or bid was published. | Add it. |
| `INVALIDATED` | The order cannot be filled for now: the NFT left the seller's wallet, the bidder no longer has the balance or allowance, or the bid was hidden. | Set it aside. It can come back. |
| `REVALIDATED` | An invalidated order can be filled again. | Put it back. |
| `CANCELLED` | The maker cancelled it. Final. | Remove it. |
| `EXECUTED` | It was filled as many times as it allows. Final. | Remove it. |

## Subscribe with GraphQL

All arguments are optional. Without any, every public GONDI order is streamed.

| Argument | |
| --- | --- |
| `collections` | Collection ids |
| `slugs` | Collections by slug, as in `gondi.xyz/collections/<slug>`, instead of or alongside `collections`. At most 50; an unknown slug fails the subscription before anything streams |
| `change` | Only this change, such as `CREATED` |

This example keeps the open orders of one collection in memory:

```ts
// npm install graphql-ws
import { createClient } from "graphql-ws";

const client = createClient({
  url: "wss://api.gondi.xyz/graphql",
  retryAttempts: Infinity,
  shouldRetry: () => true,
});

const query = `
  subscription OrderUpdates($slugs: [String!]) {
    nativeOrderUpdates(slugs: $slugs) {
      change
      orderId
      originalId
      orderType
      isAsk
      slug
      contractAddress
      tokenId
      price
      currencyAddress
      maker
      expiration
    }
  }
`;

const openOrders = new Map<string, any>();

for await (const result of client.iterate({
  query,
  variables: { slugs: ["pudgypenguins"] },
})) {
  if (result.errors) throw new Error(result.errors[0].message);
  const order = result.data!.nativeOrderUpdates as any;
  if (order.change === "CREATED" || order.change === "REVALIDATED") {
    openOrders.set(order.orderId, order);
  } else {
    openOrders.delete(order.orderId);
  }
  console.log(order.change, order.isAsk ? "listing" : "bid", order.orderId, order.price);
}
```

Each message looks like this:

```json
{
  "data": {
    "nativeOrderUpdates": {
      "change": "CREATED",
      "orderId": "17859301858",
      "originalId": "0xf37e427f6ef8c66de947db9360835193ac7e0b00e7b4334677893df5c1513a22",
      "orderType": "collection_order",
      "isAsk": false,
      "slug": "originalblokyz",
      "contractAddress": "0x86ffb7988913e85a5a07d459a5165ab1273cfe62",
      "tokenId": null,
      "price": "54400000000000000",
      "currencyAddress": "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
      "maker": "0xf29b962ba52321f0965fda8aa7c47eca267d8971",
      "expiration": "2026-12-22T13:55:45+00:00"
    }
  }
}
```

## Fields

Every message carries the order itself, so there is no need to read it again:

| Field | |
| --- | --- |
| `orderId` | GONDI's id for the order, the one the rest of the API takes: `listOrdersV2(idsInt64: [orderId])` reads it and [Get Sale Calldata](/trading-api/reference/get-order-sale-calldata/) fills it. |
| `originalId` | The order's hash. Every change of an order carries the same one, cancellations included. |
| `isAsk` | `true` for a listing, `false` for a bid. |
| `orderType` | What the order is on, such as `single_nft_order`, `collection_order`, `trait_order` or `set_bid_order`. |
| `collectionId`, `slug` | The collection. |
| `blockchain`, `contractAddress`, `tokenId` | Where it trades onchain. `tokenId` is null for a collection, trait or set bid. |
| `price`, `netAmount`, `fees` | In the currency's smallest unit. `netAmount` is the price without the fees. |
| `endPrice` | For a listing whose price falls over time, its price at `expiration`; null for a fixed price. |
| `currencyAddress` | The currency of those amounts. |
| `maker`, `taker` | `maker` is the wallet that published the order. `taker` is the zero address: anyone can fill it. |
| `startTime`, `expiration` | When it can be filled, as ISO 8601 dates. |
| `executions`, `maxExecutions` | How many times it has been filled, and how many times it can be. |
| `marketPlaceAddress` | The Seaport contract that fills it. |
| `signature`, `evmOrder` | The signed Seaport order. Pass `evmOrder(integerStrings: true)` in JavaScript, so large integers keep their digits. A cancelled order can have `"0x"` and null here. |

:::tip
Key your orders by `orderId`. If a maker submits the same signed order twice, both copies share one `originalId` and each sends its own updates.
:::

## Subscribe with gondi-js

From version 0.75.0, the [gondi-js SDK](https://github.com/gondixyz/gondi-js) has a callback per change, and reconnects on its own. In a browser or Node.js 22+:

```ts
import { GondiStreamClient } from "gondi/stream";

const stream = new GondiStreamClient({ webSocketImpl: WebSocket });
const filters = { slugs: ["pudgypenguins"] };

stream.onOrderCreated(filters, (order) => {
  console.log(order.isAsk ? "Listing" : "Bid", order.orderId, order.tokenId, order.price);
});
stream.onOrderInvalidate(filters, ({ orderId }) => console.log("Unavailable", orderId));
stream.onOrderRevalidate(filters, ({ orderId }) => console.log("Available again", orderId));
stream.onOrderCancelled(filters, ({ orderId }) => console.log("Cancelled", orderId));
stream.onOrderExecuted(filters, ({ orderId }) => console.log("Filled", orderId));
```

Every callback receives the fields above, except `taker`, with `slug` named `collectionSlug`. Amounts and `tokenId` are `bigint`, and dates are `Date` objects. Each call returns a function that stops it, and `stream.disconnect()` stops them all.

## What Is Not Streamed

* **Expiries.** No message arrives when an order expires. Drop it yourself at its `expiration`.
* **Partial fills.** A bid that can be filled several times stays open until its last fill, which sends `EXECUTED`. Each sale in between arrives as a `SALE` event on [Live Updates](/trading-api/live-updates/#streaming-new-orders-and-sales), with its `orderId`.
* **Stealth and private orders**, and orders of other marketplaces.
* **Changes from before you subscribed.** The stream starts empty. Read the open orders with [`listOrdersV2`](/trading-api/reference/list-orders/) after subscribing, and again after every reconnect, since changes sent while the socket was down are not replayed.
