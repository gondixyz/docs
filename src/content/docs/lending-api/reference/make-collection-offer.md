---
title: "Make a Collection Offer"
description: "Publishes a loan offer that the holder of any NFT of a collection can take."
prev:
  label: "Lending API"
---

| | |
| --- | --- |
| Mutations | `generateCollectionOfferToBeSigned`, `saveSignedCollectionOffer` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Required: `Authorization: Bearer <token>` from [Sign In With Ethereum](/developers/api-reference/sign-in-with-ethereum/) |

Publishes a loan offer that the holder of any NFT of a collection can take.

It takes two calls, with a signature in between:

1. **Generate**: `generateCollectionOfferToBeSigned` completes the terms with an `offerId`, the collateral contract and the validators. Nothing is published.
2. **Sign** the completed offer with the wallet, as [EIP-712](https://eips.ethereum.org/EIPS/eip-712) typed data. No gas.
3. **Save**: `saveSignedCollectionOffer`, with the same terms, what generate returned, and the signature. It checks every term, and the offer is live.

:::caution[A live offer can be taken at any time]
Until it expires or is cancelled onchain, a borrower can take the offer and the contract pulls the principal from the wallet. The wallet needs the funds, and the currency approved for `contractAddress` (a one-time transaction, [Approve the Currency](/lending-api/#approve-the-currency)). Until it has approved any, the offer is saved as inactive.
:::

## Arguments

`offerInput: CollectionOfferInput!` fields, which `signedOfferInput` repeats:

| Name | Type | Description |
| --- | --- | --- |
| `collectionId` | `Int!` | From [Get Collection](/developers/api-reference/get-collection-by-slug/) |
| `contractAddress` | `Address!` | The [loan contract](/gondi-v3/protocol-contracts/): Multi Source Loan V3.1 of the chain, or V3.2 with `lenderRefinanceDisabled` |
| `lenderAddress`, `signerAddress` | `Address!` | The signed-in wallet, in both |
| `borrowerAddress` | `Address!` | The zero address |
| `principalAddress` | `Address!` | The currency lent, such as WETH `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2`. See [Chains and Currencies](/gondi-v3/lend-with-an-agent/#chains-and-currencies) |
| `principalAmount` | `BigInt!` | The most one loan can borrow, in the currency's smallest unit and on its [step](/lending-api/reference/get-collection-offer-steps/) |
| `capacity` | `BigInt!` | The most the offer lends across all its loans, on the same step. `"0"` makes it single-use: gone once a loan takes any part of it |
| `aprBps` | `BigInt!` | APR in basis points, in whole percents: `"1000"` is 10% |
| `fee` | `BigInt!` | Origination fee for the full `principalAmount`, taken out of what the borrower receives. `"0"` for none. Not a percentage |
| `duration` | `BigInt!` | The longest the loan can run, in seconds: a multiple of 30 days, or 3, 5, 7, 10, 15, 20 or 45 days |
| `expirationTime` | `BigInt!` | When the offer stops being valid, in Unix seconds. Not when the loan ends |
| `maxSeniorRepayment` | `BigInt` | Required. The most, principal and interest, that may be repaid ahead of you when [offers combine](/gondi-v3/loan-offers/#automatic-offer-combinations). `"0"` lends in the first tranche only |
| `requiresLiquidation` | `Boolean` | Required, and not part of what is signed. The SDK sends `false` |
| `lenderRefinanceDisabled` | `Boolean` | `true` for a [Private Offer](/gondi-v3/loan-offers/#offer-options), whose loans no lender can refinance. Ethereum only (default `false`) |
| `offerValidators` | `[OfferValidatorInput!]!` | `[]` when generating, the `validators` it returned when saving |

`signedOfferInput: CollectionSignedOfferInput!` adds:

| Name | Type | Description |
| --- | --- | --- |
| `offerId`, `offerHash` | `BigInt!`, `Hash!` | As generate returned them |
| `signature` | `Signature!` | The wallet's EIP-712 signature of the offer |

## Generate the Offer

```graphql
mutation GenerateCollectionOfferToBeSigned($offerInput: CollectionOfferInput!) {
  generateCollectionOfferToBeSigned(offerInput: $offerInput) {
    offerId
    fee
    collateralAddress
    offerHash
    validators {
      validator
      arguments
    }
  }
}
```

Variables:

```json
{
  "offerInput": {
    "collectionId": 2173,
    "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
    "lenderAddress": "0xYourWalletAddress",
    "signerAddress": "0xYourWalletAddress",
    "borrowerAddress": "0x0000000000000000000000000000000000000000",
    "principalAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    "principalAmount": "1000000000000000000",
    "capacity": "2000000000000000000",
    "aprBps": "1000",
    "fee": "0",
    "duration": "2592000",
    "expirationTime": "1798761600",
    "maxSeniorRepayment": "0",
    "requiresLiquidation": false,
    "lenderRefinanceDisabled": false,
    "offerValidators": []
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
  "query": "mutation GenerateCollectionOfferToBeSigned($offerInput: CollectionOfferInput!){generateCollectionOfferToBeSigned(offerInput: $offerInput){offerId fee collateralAddress offerHash validators{validator arguments}}}",
  "variables": {
    "offerInput": {
      "collectionId": 2173,
      "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
      "lenderAddress": "0xYourWalletAddress",
      "signerAddress": "0xYourWalletAddress",
      "borrowerAddress": "0x0000000000000000000000000000000000000000",
      "principalAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      "principalAmount": "1000000000000000000",
      "capacity": "2000000000000000000",
      "aprBps": "1000",
      "fee": "0",
      "duration": "2592000",
      "expirationTime": "1798761600",
      "maxSeniorRepayment": "0",
      "requiresLiquidation": false,
      "lenderRefinanceDisabled": false,
      "offerValidators": []
    }
  }
}
EOF
```

The response:

```json
{
  "data": {
    "generateCollectionOfferToBeSigned": {
      "offerId": "17969106651000",
      "fee": "0",
      "collateralAddress": "0xbd3531da5cf5857e7cfaa92426877b022e612cf8",
      "offerHash": "0x…",
      "validators": [
        {
          "validator": "0x0000000000000000000000000000000000000000",
          "arguments": "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000"
        }
      ]
    }
  }
}
```

Copy what it returns into the offer, the `fee` included: the API may change the fee by a rounding, and the signature must cover the fee that is saved.

## Sign the Offer

The typed data's domain is the loan contract's and its primary type is `LoanOffer`. With [viem](https://viem.sh), `terms` being the generate call's input and `generated` its result:

```ts
const signature = await wallet.signTypedData({
  domain: {
    name: 'GONDI_MULTI_SOURCE_LOAN',
    version: '3.1',
    chainId: 1,
    verifyingContract: terms.contractAddress,
  },
  primaryType: 'LoanOffer',
  types: {
    LoanOffer: [
      { name: 'offerId', type: 'uint256' },
      { name: 'lender', type: 'address' },
      { name: 'fee', type: 'uint256' },
      { name: 'capacity', type: 'uint256' },
      { name: 'nftCollateralAddress', type: 'address' },
      { name: 'nftCollateralTokenId', type: 'uint256' },
      { name: 'principalAddress', type: 'address' },
      { name: 'principalAmount', type: 'uint256' },
      { name: 'aprBps', type: 'uint256' },
      { name: 'expirationTime', type: 'uint256' },
      { name: 'duration', type: 'uint256' },
      { name: 'maxSeniorRepayment', type: 'uint256' },
      { name: 'validators', type: 'OfferValidator[]' },
    ],
    OfferValidator: [
      { name: 'validator', type: 'address' },
      { name: 'arguments', type: 'bytes' },
    ],
  },
  message: {
    offerId: BigInt(generated.offerId),
    lender: terms.lenderAddress,
    fee: BigInt(generated.fee),
    capacity: BigInt(terms.capacity),
    nftCollateralAddress: generated.collateralAddress,
    nftCollateralTokenId: 0n, // 0 on a collection or trait offer, the token id on a single-NFT offer.
    principalAddress: terms.principalAddress,
    principalAmount: BigInt(terms.principalAmount),
    aprBps: BigInt(terms.aprBps),
    expirationTime: BigInt(terms.expirationTime),
    duration: BigInt(terms.duration),
    maxSeniorRepayment: BigInt(terms.maxSeniorRepayment),
    validators: generated.validators,
  },
});
```

`chainId` is the offer's chain. An offer with `lenderRefinanceDisabled` is for the V3.2 contract: its `version` is `'3.2'`, and `LoanOffer` ends with two more fields, after `validators`, also in `message`: `lenderRefinanceDisabled` (`bool`) and `borrower` (`address`, the offer's `borrowerAddress`).

## Save the Offer

Send the same terms with the returned `offerId`, `offerHash`, `fee` and `validators`, and the signature:

```graphql
mutation SaveSignedCollectionOffer($signedOfferInput: CollectionSignedOfferInput!) {
  saveSignedCollectionOffer(signedOfferInput: $signedOfferInput) {
    id
    offerId
    status
  }
}
```

Variables:

```json
{
  "signedOfferInput": {
    "collectionId": 2173,
    "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
    "lenderAddress": "0xYourWalletAddress",
    "signerAddress": "0xYourWalletAddress",
    "borrowerAddress": "0x0000000000000000000000000000000000000000",
    "principalAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    "principalAmount": "1000000000000000000",
    "capacity": "2000000000000000000",
    "aprBps": "1000",
    "fee": "0",
    "duration": "2592000",
    "expirationTime": "1798761600",
    "maxSeniorRepayment": "0",
    "requiresLiquidation": false,
    "lenderRefinanceDisabled": false,
    "offerValidators": [
      {
        "validator": "0x0000000000000000000000000000000000000000",
        "arguments": "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000"
      }
    ],
    "offerId": "17969106651000",
    "offerHash": "0x…",
    "signature": "0x…"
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
  "query": "mutation SaveSignedCollectionOffer($signedOfferInput: CollectionSignedOfferInput!){saveSignedCollectionOffer(signedOfferInput: $signedOfferInput){id offerId status}}",
  "variables": {
    "signedOfferInput": {
      "collectionId": 2173,
      "contractAddress": "0xf41B389E0C1950dc0B16C9498eaE77131CC08A56",
      "lenderAddress": "0xYourWalletAddress",
      "signerAddress": "0xYourWalletAddress",
      "borrowerAddress": "0x0000000000000000000000000000000000000000",
      "principalAddress": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
      "principalAmount": "1000000000000000000",
      "capacity": "2000000000000000000",
      "aprBps": "1000",
      "fee": "0",
      "duration": "2592000",
      "expirationTime": "1798761600",
      "maxSeniorRepayment": "0",
      "requiresLiquidation": false,
      "lenderRefinanceDisabled": false,
      "offerValidators": [
        {
          "validator": "0x0000000000000000000000000000000000000000",
          "arguments": "0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000000000000000000000000000000000000000000000"
        }
      ],
      "offerId": "17969106651000",
      "offerHash": "0x…",
      "signature": "0x…"
    }
  }
}
EOF
```

The response:

```json
{
  "data": {
    "saveSignedCollectionOffer": {
      "id": "0xf41b389e0c1950dc0b16c9498eae77131cc08a56.0xyourwalletaddress.17969106651000",
      "offerId": "17969106651000",
      "status": "OrderStatus.Active"
    }
  }
}
```

`2173` is Pudgy Penguins. The sample offer lends up to 1 WETH per loan, and 2 WETH in all, at 10% for up to 30 days.

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `offerId` | `BigInt` | The id inside the signed offer, which [hiding and cancelling](/lending-api/reference/hide-offer/) take |
| `fee` | `BigInt` | The origination fee to sign |
| `collateralAddress` | `Address` | The contract to sign as `nftCollateralAddress`. The zero address for collections whose validator checks the NFT instead |
| `validators` | `[OfferValidator!]` | The onchain checks on the NFT, to sign and save unchanged |
| `offerHash` | `Hash` | The hash to send back when saving |
| `id` | `String` | Once saved, the offer's id on GONDI |
| `status` | `String` | Once saved, `OrderStatus.Active`, or `OrderStatus.Inactive` until the currency is approved |

## Errors

| Message | Cause |
| --- | --- |
| `signerAddress and requiresLiquidation are required`, `maxSeniorRepayment is required` | The generate call needs them, although the schema lets them be missing |
| `INVALID_OFFER_STEPS_ERROR` | `principalAmount`, `capacity`, `aprBps` or the effective APR is off its [step](/gondi-v3/lend-with-an-agent/#offer-steps) |
| `INVALID_OFFER_DURATION_ERROR` | `duration` is not a multiple of 30 days, nor 3, 5, 7, 10, 15, 20 or 45 days |
| `Invalid signature` | What was signed differs from what was saved, or the signer is not `lenderAddress` |
| `User already has 2 active collection offers with the same duration and currency` | Hide one of the two first |
| `PRIVATE_COLLECTION_OFFER_NOT_ALLOWED` | `borrowerAddress` is not the zero address |
| `COLLECTION_LOANS_DISABLED` | GONDI does not take loans on the collection |

## With the SDK

[`makeCollectionOffer`](https://gondixyz.github.io/gondi-js/) makes both calls and the signature. With the client from [SDK Setup](/developers/getting-started/#sdk-setup):

```ts
import { parseEther } from 'viem';

const DAY = 86_400n;

const collectionId = await gondi.collectionId({ slug: 'pudgypenguins' });

const offer = await gondi.makeCollectionOffer({
  collectionId,
  principalAddress: WETH,
  principalAmount: parseEther('1'),
  capacity: parseEther('2'), // Up to two loans of 1 WETH.
  fee: 0n,
  aprBps: 1_000n, // 10%
  duration: 30n * DAY,
  expirationTime: BigInt(Math.floor(Date.now() / 1_000)) + DAY, // The offer is open for a day.
  maxSeniorRepayment: 0n,
});
// offer.offerId and offer.contractAddress hide or cancel it.
```
