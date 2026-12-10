---
title: "Show a Bid"
description: "Puts a bid hidden with Hide a Bid back on the order book."
---

| | |
| --- | --- |
| Mutation | `showOrder` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/) |

Puts a bid hidden with [Hide a Bid](/trading-api/reference/hide-order/) back on the order book.

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `orderIdInt64` | `Int64` | The bid to show |

## Request

```graphql
mutation ShowOrder($id: Int64!) {
  showOrder(orderIdInt64: $id) {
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
    "showOrder": {
      "id": "6214122524",
      "status": "Active"
    }
  }
}
```
