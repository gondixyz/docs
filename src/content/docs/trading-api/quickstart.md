---
title: "Quickstart"
description: "Place a GONDI collection bid from a script, end to end: sign in, approve WETH, look up the collection, publish and sign the bid, read it back and cancel it."
---

This script places a 0.01 WETH collection bid on Pudgy Penguins, valid for an hour, finds it in the order book and cancels it. It runs every step of a trading integration against the live API, once over plain HTTP and once with the [`gondi` SDK](https://www.npmjs.com/package/gondi).

You need:

* [Node.js](https://nodejs.org) 22 or later, or [Bun](https://bun.sh).
* A wallet's private key in `PRIVATE_KEY`, holding at least 0.01 WETH and a little ETH for the one-time WETH approval.

The scripts reach Ethereum through the public RPC `https://ethereum-rpc.publicnode.com`. Public endpoints are rate limited and sometimes slow; for better reliability, set `RPC_URL` to a private RPC from a provider such as Alchemy or Infura (`RPC_URL=https://… PRIVATE_KEY=0x… npx tsx quickstart.mts`).

The bid is real: while it is live, anyone holding a Pudgy Penguin can sell into it. Step 6 cancels it at once, and it expires in an hour anyway.

:::caution
Use a wallet made for testing, and keep its private key out of logs, prompts and source control.
:::

## Over HTTP

The script uses only `fetch` and [viem](https://viem.sh) for signing. Save it as `quickstart.mts` and run it:

```bash
npm install viem
PRIVATE_KEY=0x… npx tsx quickstart.mts
```

Each step maps to a guide:

1. **Sign in.** [Signing In](/trading-api/getting-started/#signing-in): get a nonce, sign the Sign-In with Ethereum message, exchange it for a session token. The token is valid for 60 days, so a real integration stores it.
2. **Approve WETH.** [Currency Approval](/trading-api/getting-started/#currency-approval): Seaport pulls the bid's WETH when a seller fills it. Skipped when the allowance already covers the bid.
3. **Look up the collection.** [Finding Collections, NFTs and Traits](/trading-api/getting-started/#finding-collections-nfts-and-traits): orders take GONDI ids, and the collection lists the royalties a bid must pay ([Required Royalties](/trading-api/placing-bids/#required-royalties)).
4. **Publish the bid.** [Placing Bids](/trading-api/placing-bids/): the first call returns the Seaport order to sign; the second sends the same input with the signature in the field `key` names.
5. **Read it back.** [Reading Orders](/trading-api/order-book-and-fills/#reading-orders).
6. **Cancel it.** [Cancelling Orders](/trading-api/cancelling-orders/): GONDI bids cancel without a transaction.

```ts
import {
  createWalletClient,
  erc20Abi,
  http,
  maxUint256,
  parseEther,
  publicActions,
  type Hex,
  type TypedDataDefinition,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const API = 'https://api.gondi.xyz/graphql';
const SEAPORT = '0x0000000000000068F116a894984e2DB1123eB395';
const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

const account = privateKeyToAccount(process.env.PRIVATE_KEY as Hex);
const wallet = createWalletClient({
  account,
  chain: mainnet,
  transport: http(process.env.RPC_URL ?? 'https://ethereum-rpc.publicnode.com'),
}).extend(publicActions);

let token: string | undefined;

async function graphql<Data>(query: string, variables: object = {}): Promise<Data> {
  const response = await fetch(API, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json();
  if (errors) throw new Error(errors.map((error: { message: string }) => error.message).join('; '));
  return data;
}

// 1. Sign in: sign a Sign-In with Ethereum message, get a session token.
const { generateSignInNonce: nonce } = await graphql<{ generateSignInNonce: string }>(
  'mutation ($input: NonceInput!) { generateSignInNonce(nonceInput: $input) }',
  { input: { walletAddress: account.address, blockchain: 'ETHEREUM' } },
);
const message = `gondi.xyz wants you to sign in with your Ethereum account:
${account.address}

Sign in with Ethereum to the app.

URI: https://api.gondi.xyz/graphql
Version: 1
Chain ID: 1
Nonce: ${nonce}
Issued At: ${new Date().toISOString()}`;
({ signInWithEthereum: token } = await graphql<{ signInWithEthereum: string }>(
  'mutation ($input: SiweInput!) { signInWithEthereum(siweInput: $input) }',
  { input: { message, signature: await wallet.signMessage({ message }) } },
));

// 2. Let Seaport spend the bid's WETH, once per wallet.
const price = parseEther('0.01');
const allowance = await wallet.readContract({
  address: WETH,
  abi: erc20Abi,
  functionName: 'allowance',
  args: [account.address, SEAPORT],
});
if (allowance < price) {
  const hash = await wallet.writeContract({
    address: WETH,
    abi: erc20Abi,
    functionName: 'approve',
    args: [SEAPORT, maxUint256],
  });
  await wallet.waitForTransactionReceipt({ hash });
}

// 3. Look the collection up: its id, and the royalties a bid must pay.
type Royalty = { beneficiary: string; percentage: number; required: boolean };
const { getCollectionBySlug: collection } = await graphql<{
  getCollectionBySlug: { id: string; royalties: Royalty[] };
}>(
  `query ($slug: String!) {
    getCollectionBySlug(slug: $slug) { id royalties { beneficiary percentage required } }
  }`,
  { slug: 'pudgypenguins' },
);
const fees = collection.royalties
  .filter((royalty) => royalty.required)
  .map((royalty) => ({
    taker: royalty.beneficiary,
    amount: ((price * BigInt(Math.round(royalty.percentage * 100))) / 10_000n).toString(),
  }));

// 4. Publish a collection bid: the first call returns the order to sign,
//    the second sends the same input with the signature.
const PUBLISH = `mutation ($orderInput: CollectionOrderInput!) {
  publishOrderForCollection(orderInput: $orderInput) {
    __typename
    ... on SignatureRequest { key typedData { types primaryType domain message } }
    ... on CollectionOrder { id price netAmount status expiration }
  }
}`;
type Published = {
  publishOrderForCollection:
    | { __typename: 'SignatureRequest'; key: string; typedData: TypedDataDefinition }
    | { __typename: 'CollectionOrder'; id: string; price: string; netAmount: string; status: string; expiration: string };
};
const now = Math.floor(Date.now() / 1_000);
const orderInput = {
  collectionId: Number(collection.id),
  currencyAddress: WETH,
  price: price.toString(),
  maxExecutions: '1',
  startTime: String(now),
  expirationTime: String(now + 3_600),
  isAsk: false,
  fees,
};
const request = (await graphql<Published>(PUBLISH, { orderInput })).publishOrderForCollection;
if (request.__typename !== 'SignatureRequest') throw new Error('Expected an order to sign');
const signature = await wallet.signTypedData(request.typedData);
const bid = (await graphql<Published>(PUBLISH, { orderInput: { ...orderInput, [request.key]: signature } }))
  .publishOrderForCollection;
if (bid.__typename !== 'CollectionOrder') throw new Error('Expected the published bid');
console.log('Published bid', bid);

// 5. Find it in the order book.
const { listOrdersV2 } = await graphql<{ listOrdersV2: { edges: { node: { id: string; price: string } }[] } }>(
  `query ($maker: [Address!]) {
    listOrdersV2(maker: $maker, side: BID, marketplaces: [NATIVE], statuses: [Active], first: 10) {
      edges { node { id price } }
    }
  }`,
  { maker: [account.address] },
);
console.log('Active bids', listOrdersV2.edges.map((edge) => edge.node));

// 6. Cancel it. GONDI bids cancel without a transaction.
const { cancelTradeOrders } = await graphql<{
  cancelTradeOrders: { cancelledOrders: { id: string; status: string }[]; onChainOrderIds: string[] };
}>(
  `mutation ($orderIds: [Int64!]!) {
    cancelTradeOrders(orderIds: $orderIds) { cancelledOrders { id status } onChainOrderIds }
  }`,
  { orderIds: [Number(bid.id)] },
);
console.log('Cancelled', cancelTradeOrders.cancelledOrders);
```

## With the SDK

The SDK signs in on its first call and runs both publish calls in `makeOrder`. Save it as `quickstart-sdk.mts`:

```bash
npm install gondi viem
PRIVATE_KEY=0x… npx tsx quickstart-sdk.mts
```

```ts
import { Gondi, OrderSide } from 'gondi';
import { createWalletClient, http, parseEther, type Hex } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';

const SEAPORT = '0x0000000000000068F116a894984e2DB1123eB395';
const WETH = '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2';

const account = privateKeyToAccount(process.env.PRIVATE_KEY as Hex);
const gondi = new Gondi({
  wallet: createWalletClient({
    account,
    chain: mainnet,
    transport: http(process.env.RPC_URL ?? 'https://ethereum-rpc.publicnode.com'),
  }),
});

// The SDK signs in on its first call.
const price = parseEther('0.01');
if (!(await gondi.isApprovedToken({ tokenAddress: WETH, to: SEAPORT, amount: price }))) {
  await (await gondi.approveToken({ tokenAddress: WETH, to: SEAPORT })).waitTxInBlock();
}

const { collectionId, royalties } = await gondi.collectionMarket({ slug: 'pudgypenguins' });
const fees = royalties
  .filter((royalty) => royalty.required)
  .map((royalty) => ({
    taker: royalty.beneficiary,
    amount: (price * BigInt(Math.round(royalty.percentage * 100))) / 10_000n,
  }));

const now = BigInt(Math.floor(Date.now() / 1_000));
const bid = await gondi.makeOrder({
  collectionId,
  currencyAddress: WETH,
  price,
  fees,
  startTime: now,
  expirationTime: now + 3_600n,
  isAsk: false,
});
console.log('Published bid', bid.id);

const { orders } = await gondi.orders({ side: OrderSide.Bid, makers: [account.address] });
console.log('Active bids', orders.map((order) => order.id));

const { offChainOrderIds } = await gondi.cancelOrders({ orderIds: [Number(bid.id)] });
console.log('Cancelled', offChainOrderIds);
```

## Next Steps

* Bid on one NFT, a trait or a handpicked set: [Placing Bids](/trading-api/placing-bids/).
* List an NFT, or buy a listing: [Listing & Buying](/trading-api/listing-and-buying/).
* Sell an NFT into a bid: [Accepting a Bid](/trading-api/order-book-and-fills/#accepting-a-bid).
* Handle errors and rate limits: [Errors & Limits](/trading-api/errors-and-limits/).
* Every endpoint, with curl examples: [API Reference](/trading-api/reference/).
