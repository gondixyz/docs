---
title: "Get Cancel Calldata"
description: "The Seaport transaction that cancels the maker's orders onchain, whether or not they could be cancelled without one."
---

| | |
| --- | --- |
| Query | `getCancelOrdersCalldata` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/) |

The Seaport transaction that cancels the maker's orders onchain, whether or not they could be cancelled without one. Use it when a cancel must be final as soon as it is mined.

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `maker` | `Address!` | The orders' maker |
| `orderIds` | `[Int64!]!` | The orders to cancel |

## Request

```graphql
query GetCancelCalldata($maker: Address!, $orderIds: [Int64!]!) {
  getCancelOrdersCalldata(maker: $maker, orderIds: $orderIds) {
    marketPlaceAddress
    calldata
  }
}
```

Variables:

```json
{
  "maker": "0xYourWallet",
  "orderIds": [
    6214122524
  ]
}
```

## Response

```json
{
  "data": {
    "getCancelOrdersCalldata": [
      {
        "marketPlaceAddress": "0x0000000000000068f116a894984e2db1123eb395",
        "calldata": "0xfd9f1e10…"
      }
    ]
  }
}
```
