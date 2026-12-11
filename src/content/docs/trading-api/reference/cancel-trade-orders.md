---
title: "Cancel Orders"
description: "Cancels the signed-in wallet's orders."
---

| | |
| --- | --- |
| Mutation | `cancelTradeOrders` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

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

With curl, `GONDI_TOKEN` holding the session token:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  -H "authorization: Bearer $GONDI_TOKEN" \
  --data @- <<'EOF'
{
  "query": "mutation CancelOrders($orderIds: [Int64!]!){cancelTradeOrders(orderIds: $orderIds){cancelledOrders{id status}onChainOrderIds cancelOrdersCalldata{marketPlaceAddress calldata}}}",
  "variables": {
    "orderIds": [6214122524]
  }
}
EOF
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

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `cancelledOrders` | `[Order]` | Orders cancelled without a transaction, with their new `status` |
| `onChainOrderIds` | `[Int64]` | Orders that still need a Seaport cancel, such as listings |
| `cancelOrdersCalldata` | `[CancelOrdersCalldata]` | The cancel of `onChainOrderIds`: usually one per marketplace, or several when the orders do not fit in one transaction. Send every `calldata` to its `marketPlaceAddress` from the maker's wallet |
