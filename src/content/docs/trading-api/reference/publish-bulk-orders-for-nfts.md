---
title: "Bulk Listings and Bids"
description: "Publishes many single-NFT listings or bids with one signature, a Seaport bulk order."
---

| | |
| --- | --- |
| Mutation | `publishBulkOrdersForNfts` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

Publishes many single-NFT listings or bids with one signature, a Seaport bulk order. With `listOnOpenSea: true` each listing is also posted to OpenSea under the same signature (public listings on Ethereum only).

This is a two-call mutation, as described in [The Signing Flow](/trading-api/placing-bids/#the-signing-flow):

1. Call it with no `signature`. It returns a `SignatureRequest`: `typedData` is the [EIP-712](https://eips.ethereum.org/EIPS/eip-712) Seaport order to sign.
2. Sign `typedData` with the wallet (no gas) and call it again with the same input plus `signature`. It returns the published order.

## Arguments

`bulkInput: BulkNFTOrdersInput!` fields:

| Name | Type | Description |
| --- | --- | --- |
| `orders` | `[SingleNFTOrderInput!]!` | The orders, each as in [List or Bid on an NFT](/trading-api/reference/publish-order-for-nft/), without `signature` |
| `listOnOpenSea` | `Boolean!` | Also list each ask on OpenSea, at its `openSeaPrice` when set (default `false`) |
| `counter` | `BigInt` | The maker's Seaport counter; looked up when missing |
| `signature` | `Signature` | Empty on the first call; the signature of `typedData` on the second |

## Request

```graphql
mutation PublishBulkOrders($bulkInput: BulkNFTOrdersInput!) {
  result: publishBulkOrdersForNfts(bulkInput: $bulkInput) {
    __typename
    ... on BulkNFTOrdersResult {
      orders {
        id
        nft {
          id
        }
        price
        isAsk
        status
        expiration
      }
      openSeaListings {
        tokenId
        status
        failureReason
      }
    }
    ... on SignatureRequest {
      key
      typedData {
        types
        primaryType
        domain
        message
      }
    }
  }
}
```

Variables:

```json
{
  "bulkInput": {
    "listOnOpenSea": false,
    "orders": [
      {
        "contractAddress": "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8",
        "tokenId": "1",
        "isAsk": true,
        "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
        "price": "12000000000000000000",
        "startTime": "1767225600",
        "expirationTime": "1767830400"
      },
      {
        "contractAddress": "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8",
        "tokenId": "2",
        "isAsk": true,
        "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
        "price": "12500000000000000000",
        "startTime": "1767225600",
        "expirationTime": "1767830400"
      }
    ],
    "signature": null
  }
}
```

With curl, `GONDI_TOKEN` holding the session token:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  -H "authorization: Bearer $GONDI_TOKEN" \
  --data @- <<'EOF'
{
  "query": "mutation PublishBulkOrders($bulkInput: BulkNFTOrdersInput!){result: publishBulkOrdersForNfts(bulkInput: $bulkInput){__typename ... on BulkNFTOrdersResult{orders{id nft{id}price isAsk status expiration}openSeaListings{tokenId status failureReason}}... on SignatureRequest{key typedData{types primaryType domain message}}}}",
  "variables": {
    "bulkInput": {
      "listOnOpenSea": false,
      "orders": [
        {
          "contractAddress": "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8",
          "tokenId": "1",
          "isAsk": true,
          "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
          "price": "12000000000000000000",
          "startTime": "1767225600",
          "expirationTime": "1767830400"
        },
        {
          "contractAddress": "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8",
          "tokenId": "2",
          "isAsk": true,
          "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
          "price": "12500000000000000000",
          "startTime": "1767225600",
          "expirationTime": "1767830400"
        }
      ],
      "signature": null
    }
  }
}
EOF
```

## Response

The first call returns the bulk order to sign:

```json
{
  "data": {
    "result": {
      "__typename": "SignatureRequest",
      "key": "signature",
      "typedData": {
        "types": {
          "OrderComponents": [
            "…"
          ],
          "OfferItem": [
            "…"
          ],
          "ConsiderationItem": [
            "…"
          ]
        },
        "primaryType": "OrderComponents",
        "domain": {
          "name": "Seaport",
          "version": "1.6",
          "chainId": 1,
          "verifyingContract": "0x0000000000000068F116a894984e2DB1123eB395"
        },
        "message": {
          "offerer": "0x…",
          "offer": [
            "…"
          ],
          "consideration": [
            "…"
          ],
          "startTime": "1767225600",
          "endTime": "1767312000",
          "…": "…"
        }
      }
    }
  }
}
```

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `__typename` | `String` | `SignatureRequest` on the first call, the order type once published |
| `key` | `String` | The input field the signature goes in, `signature` |
| `typedData` | `TypedData` | The [EIP-712](https://eips.ethereum.org/EIPS/eip-712) payload to sign: `domain`, `types`, `primaryType` and `message`, ready for viem's `signTypedData` or `eth_signTypedData_v4` |
| `orders` | `[SingleNFTOrder]` | The published orders, with `nft.id`, `price`, `isAsk`, `status` and `expiration` |
| `openSeaListings` | `[OpenSeaListingResult]` | With `listOnOpenSea`: each ask's OpenSea listing, `PENDING`, `POSTED` or `FAILED` with its `failureReason` |
