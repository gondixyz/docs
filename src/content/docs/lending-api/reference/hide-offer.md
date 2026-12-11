---
title: "Hide or Cancel an Offer"
description: "Takes the signed-in wallet's loan offers off GONDI, or cancels them onchain."
---

| | |
| --- | --- |
| Mutations | `hideOffer`, `hideOffers`, `showOffer` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

There are two ways to withdraw a loan offer:

| | Hide | Cancel |
| --- | --- | --- |
| How | `hideOffer`, through the API | A transaction on the loan contract |
| Gas | None | Yes |
| Effect | The offer leaves GONDI's lists | The contract refuses the offer for good |
| Who can still take it | Anyone who kept the signed offer, until it expires | Nobody |

:::caution[A hidden offer is still valid]
Hiding does not revoke the signature. To be sure an offer cannot be taken, cancel it onchain, or remove the currency's approval.
:::

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `contractAddress` | `Address!` | The offer's loan contract |
| `offerId` | `String!` | The offer's `offerId`, not its `id` |

`hideOffers` takes `offerIds: [String!]!` instead, up to 100 ids of the same contract. `showOffer` takes what `hideOffer` does, and puts the offer back.

## Request

```graphql
mutation HideOffer($contractAddress: Address!, $offerId: String!) {
  hideOffer(contractAddress: $contractAddress, offerId: $offerId) {
    id
    status
    hidden
  }
}
```

Variables:

```json
{
  "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
  "offerId": "17969106651000"
}
```

With curl, `GONDI_TOKEN` holding the session token:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  -H "authorization: Bearer $GONDI_TOKEN" \
  --data @- <<'EOF'
{
  "query": "mutation HideOffer($contractAddress: Address!, $offerId: String!){hideOffer(contractAddress: $contractAddress, offerId: $offerId){id status hidden}}",
  "variables": {
    "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
    "offerId": "17969106651000"
  }
}
EOF
```

## Response

```json
{
  "data": {
    "hideOffer": {
      "id": "0xf41b389e0c1950dc0b16c9498eae77131cc08a56.0xyourwalletaddress.17969106651000",
      "status": "OrderStatus.Active",
      "hidden": true
    }
  }
}
```

`hideOffer` answers `NOT_FOUND` for an offer that is not the signed-in wallet's. `hideOffers` skips those, and returns only the offers it hid:

```graphql
mutation HideOffers($contractAddress: Address!, $offerIds: [String!]!) {
  hideOffers(contractAddress: $contractAddress, offerIds: $offerIds) {
    id
    hidden
  }
}
```

`showOffer` counts the offer again towards the limit of 2 active offers for the same collection, NFT or traits, duration and currency, and fails when it is over.

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `id` | `String` | The offer's id on GONDI |
| `status` | `String` | Hiding does not change it |
| `hidden` | `Boolean` | Whether the offer is hidden |

## Cancel Onchain

With the client from [SDK Setup](/developers/getting-started/#sdk-setup), from the wallet that signed the offer:

```ts
const contractAddress = gondi.offerContractAddress(); // Or the offer's own contractAddress.

const cancellation = await gondi.cancelOffer({ id: 17969106651000n, contractAddress });
await cancellation.waitTxInBlock();

// Several offers of one contract, in one transaction:
const cancellations = await gondi.cancelOffers({ ids: [17969106651001n, 17969106651002n], contractAddress });
await cancellations.waitTxInBlock();

// The API calls above, from the SDK:
await gondi.hideOffer({ id: 17969106651000n, contractAddress });
await gondi.unhideOffer({ id: 17969106651000n, contractAddress });
```
