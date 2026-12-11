---
title: "Errors & Limits"
description: "How the GONDI API reports errors, the error codes an integration meets, rate limits, page sizes and the other limits."
---

## Error Responses

The API answers GraphQL errors with HTTP 200 and an `errors` array, as GraphQL servers do. `data` is `null` when the field that failed is the whole result:

```json
{
  "data": null,
  "errors": [
    {
      "message": "UNAUTHORIZED",
      "path": ["cancelTradeOrders"]
    }
  ]
}
```

Read `errors[].message`. It is either a code from the table below, or a readable message for an input the API refused. `path` names the field that failed. These errors carry no `extensions.code`; only the HTTP 429 and 401 answers under [Rate Limits](#rate-limits) do.

Check `errors` on every response, not only the HTTP status: a query that names an unknown field, or a variable of the wrong type, also answers HTTP 200, with the problem in `message` and its place in the query in `locations`.

## Error Codes

| Code | Meaning | What to do |
| --- | --- | --- |
| `UNAUTHORIZED` | No session token, or an invalid or expired one | Sign in again ([Signing In](/developers/getting-started/#signing-in)) and retry |
| `SIWE_ERROR` | The Sign-In with Ethereum message or its signature was refused | Check the message against the rules under [Signing In](/developers/getting-started/#signing-in): domain, URI, statement, chain id, checksummed address, an `Issued At` within 5 minutes |
| `NOT_FOUND` | No collection, NFT or order with that id or slug, or, when cancelling, an order that is not the signed-in wallet's. Lookups answer it with `null` in `data`. | Check the id and the order's `maker`; ids come from the lookups under [Finding Collections, NFTs and Traits](/developers/getting-started/#finding-collections-nfts-and-traits) |
| `ORDER_NOT_AVAILABLE` | The order can no longer be filled: it executed, was cancelled or expired | Read the order book again and pick another order |
| `INVALID_OFFER_STEPS_ERROR` | A bid's price, or a loan offer's terms, are not a multiple of their step. For a bid, the message goes on after a colon with the step and the currency's table. | Round to the step: [Price Steps](/trading-api/placing-bids/#price-steps) for a bid, [Offer Steps](/gondi-v3/lend-with-an-agent/#offer-steps) for a loan offer |
| `COLLECTION_ACTIONS_DISABLED` | Trading on the collection is turned off | Try another collection |
| `TRAIT_OFFERS_DISABLED` | Trait bids are turned off for the collection | Bid on the collection or on single NFTs |
| `GEO_BLOCKED` | The request comes from a region where GONDI does not offer trading | None |
| `OFAC_BLOCKED_ADDRESS_ERROR` | The wallet is on a sanctions list | None |
| `TRADING_HALTED` | GONDI has paused trading. Cancelling and hiding orders still work. | Retry later |

Loan offers have a few codes of their own, listed under [Make a Collection Offer](/lending-api/reference/make-collection-offer/#errors). Loan transactions revert with the contract's errors, listed on each page under Borrowing and Loans.

## Input Errors

An input the API cannot accept comes back as a readable message rather than a code. Common ones:

| Message | Cause |
| --- | --- |
| `Invalid signature` | The signature does not match the order: the second call's input differs from the first's, or the wallet that signed is not the signed-in one |
| `Invalid royalties` | `fees` does not pay a royalty the collection requires, exactly ([Required Royalties](/trading-api/placing-bids/#required-royalties)) |
| `Unsupported currency 0x…` | The currency cannot be used for orders on that chain |
| `This NFT is flagged and cannot be listed` | The NFT is reported stolen or otherwise flagged |
| `Between 1 and 100 orders are required` | `cancelTradeOrders` takes 1 to 100 ids per call; `publishBulkOrdersForNfts` takes 1 to 50 orders, with its own number in the message |
| `listOrdersV2 needs a scope (…)` | `listOrdersV2` needs `collectionIds`, `traitIds`, `nfts`, `maker`, `idsInt64` or a similar filter, except for active GONDI listings |
| `Variable '$…' got invalid value …` | A variable has the wrong type, such as an address that is not hex |

## Rate Limits

Each client IP may send **1,500 requests per minute**, counted in fixed one-minute windows. On top of that, Cloudflare limits short bursts: many requests within a few seconds can be refused even while the minute's total is under 1,500.

Over either limit, the API answers **HTTP 429** with a `Retry-After` header: the seconds to wait before the next request. Wait that long, then retry; do not retry in a loop. The per-minute limit answers with a GraphQL-shaped body:

```json
{
  "errors": [
    {
      "message": "Rate limit exceeded",
      "extensions": { "code": "RATE_LIMITED" }
    }
  ]
}
```

To stay under both limits, spread requests out instead of sending them in parallel bursts. To read many orders, page through them with `first` and `after`, keep the session token rather than signing in on every call, and use [Live Updates](/trading-api/live-updates/) instead of polling the order book. Messages on an open WebSocket are not counted.

An integration that needs more can ask for an API key on [Discord](https://discord.gg/gondi). Sent in an `x-api-key` header, the key gets a per-minute budget of its own instead of the IP's. An unknown or revoked key is refused with HTTP 401 and the code `INVALID_API_KEY`.

A 429 sent to a browser on a site other than gondi.xyz may carry no CORS headers, so the browser reports it as a network error.

## Other Limits

| | |
| --- | --- |
| Session token | Valid for 60 days |
| Sign-in message | `Issued At` within 5 minutes of the API's clock |
| Page size | `first` is capped silently: 20 orders per page in `listOrdersV2`, 30 collections in `listCollections`, 100 NFTs in `listNfts`, 50 offers in `listOffers`, 100 loans in `listLoans` |
| Cancels | 1 to 100 orders per `cancelTradeOrders` call, and per SDK `cancelOrders` call |
| Bulk orders | 1 to 50 orders per `publishBulkOrdersForNfts` call |
| Set bids | 2 to 1,000 `nftIds` |
| Fill signatures | A signed-zone bid's fill signature, inside `getOrderSaleCalldata`'s calldata, is valid for a few minutes: send the transaction right away |

## Support

Ask in the [GONDI Discord](https://discord.gg/gondi). Include the operation you sent, its variables (without signatures or tokens) and the `errors` you got back.
