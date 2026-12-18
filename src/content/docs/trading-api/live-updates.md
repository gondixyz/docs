---
title: "Live Updates"
description: "Stream new GONDI bids, listings and sales over a WebSocket with GraphQL subscriptions, instead of polling the order book."
---

The API streams new orders and sales as GraphQL subscriptions. Instead of polling `listOrdersV2`, a bot keeps one WebSocket open and reacts within a second of an order being placed.

| | |
| --- | --- |
| Endpoint | `wss://api.gondi.xyz/graphql` |
| Protocol | [`graphql-transport-ws`](https://github.com/enisdenjo/graphql-ws/blob/master/PROTOCOL.md), the protocol of the `graphql-ws` client. The legacy `graphql-ws` subprotocol is accepted too. |
| Sign-in | Not needed for the streams on this page |

## Subscribe with gondi-js

For listings and sales, the [gondi-js SDK](https://github.com/gondixyz/gondi-js#streaming-listings-and-sales) handles the WebSocket connection and reconnects automatically. In a browser or Node.js 22+, install `gondi` and subscribe to GONDI's marketplace:

```ts
import { GondiStreamClient } from "gondi/stream";

const stream = new GondiStreamClient({ webSocketImpl: WebSocket });

const stopListings = stream.onListing({}, (listing) => {
  console.log("Listed", listing.nft.url, listing.price, listing.currency.symbol);
});

stream.onSale({}, (sale) => {
  console.log("Sold", sale.nft.url, sale.price, sale.currencyAddress);
});
```

Prices are in the currency’s smallest unit. Call `stopListings()` to stop just the listings or `stream.disconnect()` to stop both subscriptions. To follow one collection, replace `{}` with `{ collections: [2487] }` using your collection ID.

The SDK also supports [new native offers and order changes](#watching-native-order-changes). Use GraphQL to select your own fields.

## Streaming New Orders and Sales

`activityUpdates` sends one message per new event. Pick the trading events with `eventTypes` and keep to GONDI's own orders with `marketplaces: [NATIVE]`:

| `eventTypes` | What arrives | `event.__typename` |
| --- | --- | --- |
| `SALE_LISTING` | A new listing | `SingleNFTOrder`, `SellAndRepayOrder` |
| `BUY_OFFER` | A new bid on one NFT | `SingleNFTOrder` |
| `COLLECTION_BUY_OFFER` | A new collection or trait bid | `CollectionOrder`, `TraitOrder`, `MultipleTraitOrder` |
| `SALE` | An NFT sold; `orderId` is the order it filled | `Sale` |

The other filters are optional and combine:

| Argument | |
| --- | --- |
| `collections` | Collection ids |
| `slugs` | Collections by slug, as in `gondi.xyz/collections/<slug>`, instead of or alongside `collections`. An unknown slug fails the subscription before anything streams |
| `nfts` | NFT ids. Collection and trait bids on those NFTs' collections match too. |
| `users`, `usersSide` | Only events of these wallets, on the `FROM` or `TO` side or `ANY` (the default) |
| `priceUsd` | `{ min, max }` in USD |

```ts
// npm install graphql-ws
import { createClient } from "graphql-ws";

const client = createClient({
  url: "wss://api.gondi.xyz/graphql",
  retryAttempts: Infinity,
  shouldRetry: () => true,
});

const query = `
  subscription NativeOrders($slugs: [String!]) {
    activityUpdates(
      eventTypes: [SALE_LISTING, BUY_OFFER, COLLECTION_BUY_OFFER, SALE]
      marketplaces: [NATIVE]
      slugs: $slugs
    ) {
      changedAt
      event {
        __typename
        id
        ... on Order {
          price
          currencyAddress
          isAsk
          maker
          expiration
        }
        ... on Sale {
          price
          currencyAddress
          orderId
          txHash
        }
      }
    }
  }
`;

for await (const result of client.iterate({
  query,
  variables: { slugs: ["pudgypenguins"] },
})) {
  if (result.errors) throw new Error(result.errors[0].message);
  const { event } = result.data!.activityUpdates as any;
  console.log(event.__typename, event.id, event.price, event.currencyAddress);
}
```

Each message looks like this:

```json
{
  "data": {
    "activityUpdates": {
      "changedAt": "2026-12-10T16:18:30.430739+00:00",
      "event": {
        "__typename": "CollectionOrder",
        "id": "17772888195",
        "price": "100000000000000000",
        "currencyAddress": "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2",
        "isAsk": false,
        "maker": "0xf29b962ba52321f0965fda8aa7c47eca267d8971",
        "expiration": "2026-12-10T16:28:30+00:00"
      }
    }
  }
}
```

An order's `id` is the id the rest of the API takes: `listOrdersV2(idsInt64: [id])` reads the whole order, and [`getOrderSaleCalldata`](/trading-api/order-book-and-fills/#accepting-a-bid) accepts a bid with it.

## Watching an NFT's Listings

`saleListingUpdates` sends a message whenever a public listing on an NFT is added, changed or removed. It carries only which NFT changed, so read its listings again with `listOrdersV2` when one arrives. Filter it with `collections` or their `slugs`, `nftIds` and `marketplaces`.

```graphql
subscription NativeListingChanges {
  saleListingUpdates(slugs: ["pudgypenguins"], marketplaces: [NATIVE]) {
    collectionId
    nftId
    changedAt
  }
}
```

## Watching Native Order Changes

`nativeOrderUpdates` streams changes for public listings and bids on GONDI's own marketplace. Subscribe by collection ID or slug. You can also pass a single `change` to receive only that event.

| Change | When it arrives |
| --- | --- |
| `CREATED` | A public native listing or bid is created and available. |
| `INVALIDATED` | A previously available order becomes inactive or hidden. |
| `REVALIDATED` | An order becomes active and visible again. |
| `CANCELLED` | A public native order is cancelled. |

```graphql
subscription WatchNativeOrders($slugs: [String!]) {
  nativeOrderUpdates(slugs: $slugs) {
    orderId
    isAsk
    change
    collectionId
    nftId
  }
}
```

`isAsk` is true for a listing and false for a bid. The `orderId` matches the order's `id` in `activityUpdates` and can be passed to `listOrdersV2(idsInt64: [...])` to refresh the order. `nftId` can be null for a collection or trait bid.

With `gondi@0.72.0` or later:

```ts
import { GondiStreamClient } from "gondi/stream";

const stream = new GondiStreamClient({ webSocketImpl: WebSocket });
const filters = { slugs: ["pudgypenguins"] };

stream.onOrderCreated(filters, ({ orderId, isAsk }) => console.log("New order", orderId, isAsk));
stream.onOffer(filters, (offer) => console.log("New bid details", offer.id, offer.target));
stream.onOrderInvalidate(filters, ({ orderId }) => console.log("Unavailable", orderId));
stream.onOrderRevalidate(filters, ({ orderId }) => console.log("Available again", orderId));
stream.onOrderCancelled(filters, ({ orderId }) => console.log("Cancelled", orderId));
```

Use `onListing` and `onOffer` for details such as price and expiration. Both creation callbacks can report the same bid if you subscribe to `onOrderCreated` and `onOffer`. Match by order ID. On reconnect, refresh your order book before relying on it again.

## What Is Not Streamed

* **Dedicated expiry and fill messages in `nativeOrderUpdates`.** Use the order's expiration timestamp and the `SALE` event's `orderId`. A partially filled bid can still have executions remaining.
* **Set bids.** `SetBidOrder` bids are not sent by `activityUpdates`.
* **Events from before the connection opened.** A stream starts at the moment you subscribe. After a reconnect, read the order book once with `listOrdersV2` to catch up on what you missed.

## Connection

* Run every subscription on one connection: the client sends each as its own operation over the same socket.
* Reconnect when the socket drops, as the `retryAttempts` and `shouldRetry` options above do, and read the order book again afterwards.
* The server pings; `graphql-ws` answers on its own. A client written by hand answers each `{"type":"ping"}` with `{"type":"pong"}`.

Without a library, the exchange on the socket is:

```text
→ {"type":"connection_init","payload":{}}
← {"type":"connection_ack"}
→ {"id":"1","type":"subscribe","payload":{"query":"subscription { saleListingUpdates(marketplaces: [NATIVE]) { collectionId nftId changedAt } }"}}
← {"id":"1","type":"next","payload":{"data":{"saleListingUpdates":{"collectionId":13068,"nftId":7652822,"changedAt":"2026-12-10T16:15:33.179999+00:00"}}}}
→ {"id":"1","type":"complete"}
```

Open the socket with the `graphql-transport-ws` subprotocol, for example `new WebSocket("wss://api.gondi.xyz/graphql", "graphql-transport-ws")`.
