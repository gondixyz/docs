---
title: "Bid on Traits"
description: "Publishes a bid that any NFT carrying every trait in traitIds can fill."
---

| | |
| --- | --- |
| Mutation | `publishOrderForTrait` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

Publishes a bid that any NFT carrying every trait in `traitIds` can fill. One trait id makes a `TraitOrder`; several make a `MultipleTraitOrder`.

This is a two-call mutation, as described in [The Signing Flow](/trading-api/placing-bids/#the-signing-flow):

1. Call it with no `signature`. It returns a `SignatureRequest`: `typedData` is the [EIP-712](https://eips.ethereum.org/EIPS/eip-712) Seaport order to sign.
2. Sign `typedData` with the wallet (no gas) and call it again with the same input plus `signature`. It returns the published order.

## Arguments

`orderInput: TraitOrderInput!` fields:

| Name | Type | Description |
| --- | --- | --- |
| `traitIds` | `[Int!]!` | The traits the NFT must carry, all of them. Ids are from [List Traits](/developers/api-reference/list-traits/) |
| `maxExecutions` | `BigInt` | How many NFTs the bid buys (default 1) |
| `isAsk` | `Boolean` | `false` |
| `currencyAddress` | `Address!` | The order's currency, such as WETH `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2` |
| `price` | `BigInt` | What one fill costs the buyer, fees included, in the currency's smallest unit |
| `amount` | `BigInt` | Alternative to `price`: the price is `amount` plus the `fees`. Send one of the two |
| `fees` | `[OrderFee!]` | Extra fee recipients, `{ amount, taker }`; required royalties go here. GONDI's platform fees are added when missing |
| `startTime` | `BigInt!` | Unix seconds |
| `expirationTime` | `BigInt!` | Unix seconds |
| `taker` | `Address` | Only this wallet can fill the order |
| `stealth` | `Boolean` | Publish as a [stealth bid](/trading-api/stealth-bids/) |
| `counter` | `BigInt` | The maker's Seaport counter; looked up when missing |
| `signature` | `Signature` | Empty on the first call; the signature of `typedData` on the second |

## Request

```graphql
mutation PublishOrderForTrait($orderInput: TraitOrderInput!) {
  result: publishOrderForTrait(orderInput: $orderInput) {
    __typename
    ... on TraitOrder {
      id
      price
      netAmount
      fees
      currencyAddress
      maker
      isAsk
      status
      startTime
      expiration
      executions
      maxExecutions
      cancelsOffChain
      marketPlaceAddress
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
  "orderInput": {
    "traitIds": [
      12276798
    ],
    "isAsk": false,
    "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    "price": "2100000000000000000",
    "startTime": "1767225600",
    "expirationTime": "1767312000",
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
  "query": "mutation PublishOrderForTrait($orderInput: TraitOrderInput!){result: publishOrderForTrait(orderInput: $orderInput){__typename ... on TraitOrder{id price netAmount fees currencyAddress maker isAsk status startTime expiration executions maxExecutions cancelsOffChain marketPlaceAddress}... on SignatureRequest{key typedData{types primaryType domain message}}}}",
  "variables": {
    "orderInput": {
      "traitIds": [12276798],
      "isAsk": false,
      "currencyAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      "price": "2100000000000000000",
      "startTime": "1767225600",
      "expirationTime": "1767312000",
      "signature": null
    }
  }
}
EOF
```

## Response

The first call returns the order to sign:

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

The query selects `TraitOrder`; add `... on MultipleTraitOrder` with the same fields for a bid on several traits. Trait ids are under [List Traits](/developers/api-reference/list-traits/).

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `__typename` | `String` | `SignatureRequest` on the first call, the order type once published |
| `key` | `String` | The input field the signature goes in, `signature` |
| `typedData` | `TypedData` | The [EIP-712](https://eips.ethereum.org/EIPS/eip-712) payload to sign: `domain`, `types`, `primaryType` and `message`, ready for viem's `signTypedData` or `eth_signTypedData_v4` |
| `id` | `String` | The order id, which cancels, hides and fills take as an `Int64` |
| `price` | `BigInt` | What one fill costs the buyer, fees included, in the currency's smallest unit |
| `netAmount` | `BigInt` | What the seller receives per fill: `price` minus `fees` |
| `fees` | `BigInt` | Platform fees and royalties per fill |
| `currencyAddress` | `Address` | The order's currency; the zero address is native ETH |
| `maker` | `Address` | The wallet that signed the order |
| `isAsk` | `Boolean` | `true` for a listing, `false` for a bid |
| `status` | `String` | `Active`, `Executed`, `Cancelled`, `Expired`, `Inactive` (the maker no longer holds the listed NFT) or `Outperformed` |
| `startTime`, `expiration` | `DateTime` | When the order opens and expires |
| `executions`, `maxExecutions` | `Int` | Fills so far, and how many the order allows |
| `cancelsOffChain` | `Boolean` | Whether `cancelTradeOrders` cancels it without a transaction |
| `marketPlaceAddress` | `Address` | The Seaport contract the order settles on, where fill and cancel transactions go |
