---
title: "Get Sale Calldata"
description: "The transaction that fills an order: buys a listing, or sells an NFT into a bid."
---

| | |
| --- | --- |
| Query | `getOrderSaleCalldata` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

The transaction that fills an order: buys a listing, or sells an NFT into a bid. Send the calldata from the taker's wallet to the order's `marketPlaceAddress`, with the order's `price` as `value` when its currency is native ETH. For a bid in GONDI's signed zone the calldata carries a fill signature valid for a few minutes, so send it right away.

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `orderIdInt64` | `Int64` | The order to fill |
| `nftId` | `Int` | The NFT bought or sold; required for collection, trait and set bids |
| `taker` | `Address` | The wallet sending the transaction; the signed-in wallet when omitted |

## Request

```graphql
query GetSaleCalldata($orderId: Int64!, $nftId: Int!, $taker: Address!) {
  getOrderSaleCalldata(orderIdInt64: $orderId, nftId: $nftId, taker: $taker)
}
```

Variables:

```json
{
  "orderId": 6214122524,
  "nftId": 1643442,
  "taker": "0xYourWallet"
}
```

With curl, `GONDI_TOKEN` holding the session token:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  -H "authorization: Bearer $GONDI_TOKEN" \
  --data @- <<'EOF'
{
  "query": "query GetSaleCalldata($orderId: Int64!, $nftId: Int!, $taker: Address!){getOrderSaleCalldata(orderIdInt64: $orderId, nftId: $nftId, taker: $taker)}",
  "variables": {
    "orderId": 6214122524,
    "nftId": 1643442,
    "taker": "0xYourWallet"
  }
}
EOF
```

`nftId` `1643442` is Pudgy Penguin #1, from [Get NFT By Slug And Token Id](/developers/api-reference/get-nft-by-slug-and-token-id/).

## Response

```json
{
  "data": {
    "getOrderSaleCalldata": "0xe7acab24…"
  }
}
```

Before selling into a bid, approve the NFT contract (`setApprovalForAll`) to the OpenSea conduit, `0x1E0049783F008A0085193E00003D00cd54003c71`; see [Accepting a Bid](/trading-api/order-book-and-fills/#accepting-a-bid). To buy a listing, see [Buying a Listing](/trading-api/listing-and-buying/#buying-a-listing).

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `getOrderSaleCalldata` | `Hex` | The Seaport fill to send from `taker` to the order's `marketPlaceAddress`. For a native ETH listing, send the listing's `price` as the transaction's `value`. |
