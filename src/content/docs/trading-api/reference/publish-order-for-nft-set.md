---
title: "Bid on a Set of NFTs"
description: "Publishes a bid that any NFT of a handpicked set of one ERC-721 collection can fill, up to maxExecutions times, one NFT per fill."
---

| | |
| --- | --- |
| Mutation | `publishOrderForNftSet` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

Publishes a bid that any NFT of a handpicked set of one ERC-721 collection can fill, up to `maxExecutions` times, one NFT per fill. Pass the set as `nftIds`, or as a trait `condition` the API turns into one.

This is a two-call mutation, as described in [The Signing Flow](/trading-api/placing-bids/#the-signing-flow):

1. Call it with no `signature`. It returns a `SignatureRequest`: `typedData` is the [EIP-712](https://eips.ethereum.org/EIPS/eip-712) Seaport order to sign.
2. Sign `typedData` with the wallet (no gas) and call it again with the same input plus `signature`. It returns the published order.

## Arguments

`orderInput: NftSetOrderInput!` fields:

| Name | Type | Description |
| --- | --- | --- |
| `collectionId` | `Int!` | From [Get Collection](/developers/api-reference/get-collection-by-slug/) |
| `nftIds` | `[Int!]` | The NFTs that can fill the bid: 2 to 1,000, all of the collection. Ids come from [Get NFT by Slug and Token](/developers/api-reference/get-nft-by-slug-and-token-id/) |
| `condition` | `NftSetConditionInput` | Alternative to `nftIds`: the NFTs that match [a trait condition](#trait-conditions). Send one of the two |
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
mutation PublishOrderForNftSet($orderInput: NftSetOrderInput!) {
  result: publishOrderForNftSet(orderInput: $orderInput) {
    __typename
    ... on SetBidOrder {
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
      eligibleTokenCount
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
    "collectionId": 2173,
    "nftIds": [
      1643442,
      1643443,
      1643444
    ],
    "isAsk": false,
    "maxExecutions": "2",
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
  "query": "mutation PublishOrderForNftSet($orderInput: NftSetOrderInput!){result: publishOrderForNftSet(orderInput: $orderInput){__typename ... on SetBidOrder{id price netAmount fees currencyAddress maker isAsk status startTime expiration executions maxExecutions eligibleTokenCount cancelsOffChain marketPlaceAddress}... on SignatureRequest{key typedData{types primaryType domain message}}}}",
  "variables": {
    "orderInput": {
      "collectionId": 2173,
      "nftIds": [1643442, 1643443, 1643444],
      "isAsk": false,
      "maxExecutions": "2",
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

`2173` is Pudgy Penguins' collection id, and the three `nftIds` are its tokens 1, 2 and 3.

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

The order the bidder signs offers `price × maxExecutions`, so the balance and allowance must cover every fill.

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
| `eligibleTokenCount` | `Int` | How many NFTs can fill the bid |
| `cancelsOffChain` | `Boolean` | Whether `cancelTradeOrders` cancels it without a transaction |
| `marketPlaceAddress` | `Address` | The Seaport contract the order settles on, where fill and cancel transactions go |

## Trait Conditions

`condition` names the NFTs by their traits instead of one by one. The set is fixed when the bid is signed: an NFT that gains a matching trait later does not join it. Send one of these two fields:

| Name | Type | Description |
| --- | --- | --- |
| `anyTraitIds` | `[Int!]` | 2 to 10 traits of one key, such as two backgrounds: an NFT carrying any of them can fill the bid |
| `expression` | `JSON` | A nested condition, built from the nodes below |

An `expression` is `{"all": [nodes]}` or `{"any": [nodes]}`, each with at least 2 nodes, up to 4 levels deep and 10 traits in all:

| Node | Matches |
| --- | --- |
| `{"all": [nodes]}` | NFTs that match every node |
| `{"any": [nodes]}` | NFTs that match at least one node |
| `{"trait": traitId}` | NFTs carrying the trait |
| `{"token": nftId}` | That NFT |
| `{"not": node}` | Excludes what `node` matches. Only inside an `all`, next to what it excludes from |
| `{"collection": true}` | Every NFT of the collection. Only inside an `all` with a `not` |

Pudgy Penguins with a Blue or Mint background, except token 2:

```json
{
  "expression": {
    "all": [
      { "any": [{ "trait": 12276798 }, { "trait": 12507716 }] },
      { "not": { "token": 1643443 } }
    ]
  }
}
```

`previewNftSetCondition(collectionId, condition)` returns what a condition matches before you bid on it: `matchCount` and up to 10 `previewNfts`. Trait ids are listed under [Finding Collections, NFTs and Traits](/developers/getting-started/#finding-collections-nfts-and-traits). A condition of one trait alone is refused: for that, or for NFTs carrying every one of several traits, use [Bid on Traits](/trading-api/reference/publish-order-for-trait/).
