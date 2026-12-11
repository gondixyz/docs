---
title: "Getting Started"
description: "Start building on GONDI: the GraphQL endpoint, the SDK, signing in with a wallet, finding collection, NFT and trait ids, and how amounts and times are written."
prev:
  label: "Developers"
next:
  label: "API Reference"
---

GONDI's API lets a script, a trading desk or an AI agent trade NFTs, lend and borrow the way the GONDI app does. It is the same GraphQL API the app uses.

Reads are public. Anything that creates, cancels or accepts an order or an offer needs a signed-in wallet. No API key is needed: a wallet signature is the only credential, as described under [Signing In](#signing-in). An integration that needs a higher rate limit can [ask for a key](/developers/errors-and-limits/#rate-limits).

| | |
| --- | --- |
| Endpoint | `https://api.gondi.xyz/graphql` |
| Schema | Introspection is enabled: any GraphQL client can load the full schema. Explore it in [GraphiQL](https://api.gondi.xyz/graphql). |
| SDK | [`gondi`](https://www.npmjs.com/package/gondi) on npm, with its reference at [gondixyz.github.io/gondi-js](https://gondixyz.github.io/gondi-js/) |

## SDK Setup

The SDK snippets in these docs use the [`gondi`](https://www.npmjs.com/package/gondi) SDK with [viem](https://viem.sh), and share this client:

```bash
bun add gondi viem # With npm: npm install --ignore-scripts gondi viem
```

```ts
import { Gondi } from 'gondi';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

const wallet = createWalletClient({
  account: privateKeyToAccount(process.env.PRIVATE_KEY as `0x${string}`),
  transport: http(process.env.RPC_URL),
  chain: mainnet,
});
const gondi = new Gondi({ wallet });
```

The client signs in to the API by itself, and checks each transaction against the chain before sending it: one that would revert throws instead.

:::caution
The wallet signs orders, offers and transactions that move real funds. Keep its private key out of code, logs and prompts, and only approve the contracts named in these docs and under [Protocol Contracts](/gondi-v3/protocol-contracts/).
:::

## Signing In

Mutations that create or cancel orders and offers act for the signed-in wallet, which is always the order's maker or the offer's lender.

1. `generateSignInNonce(nonceInput: { walletAddress })` returns a nonce.
2. The wallet signs a [Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361) message carrying that nonce, as a plain `personal_sign` message. This is a signature, not a transaction, so it costs no gas.
3. `signInWithEthereum(siweInput: { message, signature })` returns a session token, valid for 60 days. When it expires, calls that need it answer `UNAUTHORIZED`: sign in again.
4. Send it as `Authorization: Bearer <token>` on every call that needs a signed-in wallet.

The API checks the message strictly and rejects it unless:

* the domain is `gondi.xyz` and the URI is `https://api.gondi.xyz/graphql`;
* the statement is exactly `Sign in with Ethereum to the app.`;
* the chain id is `1` (Ethereum);
* the address is checksummed ([EIP-55](https://eips.ethereum.org/EIPS/eip-55));
* `Issued At` is within 5 minutes of the API's clock.

The message to sign, line by line:

```text
gondi.xyz wants you to sign in with your Ethereum account:
0xYourChecksummedWalletAddress

Sign in with Ethereum to the app.

URI: https://api.gondi.xyz/graphql
Version: 1
Chain ID: 1
Nonce: <nonce from generateSignInNonce>
Issued At: 2026-11-04T17:00:00.000Z
```

The SDK builds and signs this message on its first authenticated call and reuses the session.

Trading calls are refused from geoblocked regions, and while GONDI pauses trading.

## Finding Collections, NFTs and Traits

Orders and loan offers name collections, NFTs and traits by GONDI ids, not by contract address. Look them up once and keep them:

| You have | Query | Returns |
| --- | --- | --- |
| A collection slug | `getCollectionBySlug(slug)` | `Collection.id` |
| A collection slug and token id | `getNftBySlugAndTokenId(slug, tokenId)` | `NFT.id` |
| A trait name and value | [`listCollectionTraitValues`](/developers/api-reference/list-traits/)`(collectionIds, key, searchTerm)` | `TraitValue.id`, with its `key` and `value` |

```graphql
query Ids {
  getCollectionBySlug(slug: "pudgypenguins") {
    id
  }
  getNftBySlugAndTokenId(slug: "pudgypenguins", tokenId: "1") {
    id
  }
  listCollectionTraitValues(
    collectionIds: [2173] # Pudgy Penguins
    key: ["Background"]
    first: 20
  ) {
    edges {
      node {
        id
        key
        value
      }
    }
  }
}
```

The SDK wraps the first two as `gondi.collectionId({ slug })` and `gondi.nftId({ slug, tokenId })`.

## Amounts and Times

* **Amounts** are `BigInt` strings in the currency's smallest unit: WETH has 18 decimals, USDC 6.
* **Rates** are in basis points: `1000` is 10%.
* **Durations** are in seconds: 30 days is `2592000`.
* **`startTime` and `expirationTime`** are Unix timestamps in seconds. A loan's `startTime` and `endDate` are ISO 8601 dates.

## Approvals

A wallet approves a contract once before it can move its currency or NFTs. Which one depends on what you do:

| To | Approve |
| --- | --- |
| Bid on NFTs | The currency, to Seaport: [Currency Approval](/trading-api/placing-bids/#currency-approval) |
| List an NFT, or sell one into a bid | The NFT, to the OpenSea conduit: [NFT Approval](/trading-api/listing-and-buying/#nft-approval) |
| Lend, or repay a loan | The currency, to the loan contract: [Approve the Currency](/lending-api/#approve-the-currency) |
| Borrow | The NFT, to the loan contract: [Take a Loan](/lending-api/reference/take-a-loan/#approve-the-nft) |

## Next Steps

* **Trade**: [Placing Bids](/trading-api/placing-bids/) and [Listing & Buying](/trading-api/listing-and-buying/).
* **Lend**: [Lend with an Agent](/gondi-v3/lend-with-an-agent/) makes a first loan offer.
* **Look up an operation**: the [API Reference](/developers/api-reference/) has one page for each.

Questions or problems: ask in the [GONDI Discord](https://discord.gg/gondi).
