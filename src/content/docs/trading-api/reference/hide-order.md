---
title: "Hide a Bid"
description: "Takes one of the signed-in wallet's bids off GONDI's order book without cancelling it: the signed order stays valid."
---

| | |
| --- | --- |
| Mutation | `hideOrder` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/) |

Takes one of the signed-in wallet's bids off GONDI's order book without cancelling it: the signed order stays valid. Use it to pause a bid, and [Cancel Orders](/trading-api/reference/cancel-trade-orders/) to withdraw one. Listings cannot be hidden.

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `orderIdInt64` | `Int64` | The bid to hide |

## Request

```graphql
mutation HideOrder($id: Int64!) {
  hideOrder(orderIdInt64: $id) {
    id
    status
  }
}
```

Variables:

```json
{
  "id": 6214122524
}
```

## Response

```json
{
  "data": {
    "hideOrder": {
      "id": "6214122524",
      "status": "Active"
    }
  }
}
```
