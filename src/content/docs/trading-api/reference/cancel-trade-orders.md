---
title: "Cancel Orders"
description: "Cancels the signed-in wallet's orders."
---

| | |
| --- | --- |
| Mutation | `cancelTradeOrders` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/trading-api/reference/sign-in-with-ethereum/) |

Cancels the signed-in wallet's orders. Bids in GONDI's signed zone (`cancelsOffChain: true`) are cancelled at once, without a transaction. The rest, listings among them, come back with the Seaport cancel to send. See [Cancelling Orders](/trading-api/cancelling-orders/).

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `orderIds` | `[Int64!]!` | The orders to cancel |

## Request

```graphql
mutation CancelOrders($orderIds: [Int64!]!) {
  cancelTradeOrders(orderIds: $orderIds) {
    cancelledOrders {
      id
      status
    }
    onChainOrderIds
    cancelOrdersCalldata {
      marketPlaceAddress
      calldata
    }
  }
}
```

Variables:

```json
{
  "orderIds": [
    6214122524
  ]
}
```

## Response

```json
{
  "data": {
    "cancelTradeOrders": {
      "cancelledOrders": [
        {
          "id": "6214122524",
          "status": "Cancelled"
        }
      ],
      "onChainOrderIds": [],
      "cancelOrdersCalldata": []
    }
  }
}
```

Send each `calldata` to its `marketPlaceAddress` from the maker's wallet; those orders are cancelled once the transaction is mined.
