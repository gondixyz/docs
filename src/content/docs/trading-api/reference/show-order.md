---
title: "Show a Bid"
description: "Puts a bid hidden with Hide a Bid back on the order book."
next:
  label: "Lending API"
---

| | |
| --- | --- |
| Mutation | `showOrder` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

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

With curl, `GONDI_TOKEN` holding the session token:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  -H "authorization: Bearer $GONDI_TOKEN" \
  --data @- <<'EOF'
{
  "query": "mutation ShowOrder($id: Int64!){showOrder(orderIdInt64: $id){id status}}",
  "variables": {
    "id": 6214122524
  }
}
EOF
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

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `id` | `Int64` | The order |
| `status` | `String` | The order's status, back in GONDI's order book |
