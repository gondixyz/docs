---
title: "Listing & Buying"
description: "List an NFT for sale through the GONDI API, buy a GONDI listing with the sale calldata the API builds, and cancel a listing onchain."
---

A listing is a signed [Seaport](https://github.com/ProjectOpenSea/seaport) order that sells one NFT. It is published like a bid, with the same signing flow, and bought with a transaction the API builds.

## Listing an NFT

### NFT Approval

GONDI orders move NFTs through the OpenSea conduit, with conduit key `0x0000007b02230091a7ed01230072f7006a004d60a8d4e71d599b8104250f0000`. Before listing an NFT or selling one into a bid, approve the NFT contract (`setApprovalForAll`) to the conduit, `0x1E0049783F008A0085193E00003D00cd54003c71`, once per NFT contract. A wallet that has listed the collection on OpenSea has already approved it.

```ts
const OPENSEA_CONDUIT = '0x1E0049783F008A0085193E00003D00cd54003c71';
const PUDGY_PENGUINS = '0xBd3531dA5CF5857e7CfAA92426877b022e612cf8';

const nftApproval = await gondi.approveNFTForAll({
  nftAddress: PUDGY_PENGUINS,
  standard: 'ERC721',
  to: OPENSEA_CONDUIT,
});
await nftApproval.waitTxInBlock();
```

Without the approval, a buyer's transaction reverts.

### Publish the Listing

`publishOrderForNft` with `isAsk: true` publishes a listing. It takes the fields under [Placing Bids](/trading-api/placing-bids/#inputs), and:

| Field | |
| --- | --- |
| `contractAddress`, `tokenId` | The NFT to sell. The signed-in wallet must hold it. |
| `currencyAddress` | The zero address, `0x0000000000000000000000000000000000000000`, for ETH, or an ERC-20 such as WETH |
| `price` | What the buyer pays. Platform fees and royalties come out of it; the seller receives `netAmount`. |
| `endPrice` | Optional: the price falls linearly from `price` to this by `expirationTime` |

As with bids, every royalty the collection marks `required` must be in `fees` ([Required Royalties](/trading-api/placing-bids/#required-royalties)). Listings have no price step.

The first call returns the order to sign; sign `typedData` and send the same input again with the signature ([The Signing Flow](/trading-api/placing-bids/#the-signing-flow)):

```graphql
mutation List($signature: Signature) {
  publishOrderForNft(
    orderInput: {
      contractAddress: "0xBd3531dA5CF5857e7CfAA92426877b022e612cf8" # Pudgy Penguins
      tokenId: "1"
      currencyAddress: "0x0000000000000000000000000000000000000000" # ETH
      price: "12000000000000000000"
      startTime: "1767225600"
      expirationTime: "1767830400"
      isAsk: true
      signature: $signature
    }
  ) {
    __typename
    ... on SignatureRequest {
      key
      typedData {
        types
        primaryType
        domain
        message
      }
    }
    ... on SingleNFTOrder {
      id
      price
      netAmount
      status
    }
  }
}
```

With the SDK, `makeOrder` signs and publishes in one call:

```ts
const now = BigInt(Math.floor(Date.now() / 1_000));

const listing = await gondi.makeOrder({
  contractAddress: '0xBd3531dA5CF5857e7CfAA92426877b022e612cf8', // Pudgy Penguins
  tokenId: 1n,
  currencyAddress: zeroAddress, // ETH
  price: parseEther('12'),
  startTime: now,
  expirationTime: now + 7n * 86_400n,
  isAsk: true,
});
console.log(listing.id);
```

To list several NFTs with one signature, use [`publishBulkOrdersForNfts`](/trading-api/reference/publish-bulk-orders-for-nfts/), or `gondi.makeOrders` in the SDK.

## Buying a Listing

### Find the Listing

Read active listings from the order book with `side: ASK`. Select `evmOrder`: its `conduitKey` decides which contract an ERC-20 payment is approved to.

```graphql
query Listings {
  listOrdersV2(
    side: ASK
    collectionIds: [2173] # Pudgy Penguins
    marketplaces: [NATIVE]
    statuses: [Active]
    sortBy: [{ field: PRICE, order: ASC }]
    first: 5
  ) {
    edges {
      node {
        id
        price
        currencyAddress
        marketPlaceAddress
        evmOrder(integerStrings: true)
        ... on SingleNFTOrder {
          nft {
            id
            tokenId
          }
        }
      }
    }
  }
}
```

To find the listing of one NFT, pass `nfts: [{ nftId, collectionId }]` instead of `collectionIds`.

### Pay for It

* **ETH listings** (`currencyAddress` is the zero address): send the listing's `price` as the transaction's `value`. No approval.
* **ERC-20 listings**: the buyer approves the currency for the contract the listing's `evmOrder.conduitKey` names: the OpenSea conduit for OpenSea's key, `0x0000007b02230091a7ed01230072f7006a004d60a8d4e71d599b8104250f0000`, or Seaport for the zero key. The buyer's payment moves through the same conduit as the seller's NFT.

### Send the Purchase

`getOrderSaleCalldata(orderIdInt64, nftId, taker)` returns the Seaport transaction that fills the listing for `taker`, the signed-in buyer. Send it to the listing's `marketPlaceAddress` from that wallet. The NFT goes to `taker`.

In this sketch, `graphql(query, variables)` posts to the API with the session token from [Signing In](/developers/getting-started/#signing-in) and returns `data`, and `wallet` is a viem wallet client for `account`, extended with `publicActions`:

```ts
const SEAPORT = '0x0000000000000068F116a894984e2DB1123eB395';
const OPENSEA_CONDUIT_KEY = '0x0000007b02230091a7ed01230072f7006a004d60a8d4e71d599b8104250f0000';
const OPENSEA_CONDUIT = '0x1E0049783F008A0085193E00003D00cd54003c71';

type Listing = {
  id: string;
  price: string;
  currencyAddress: Address;
  marketPlaceAddress: Address;
  evmOrder: { conduitKey: Hex };
  nft: { id: string };
};
const ask: Listing = …; // from the query above, with the listed NFT's id
const nftId = Number(ask.nft.id);

if (ask.currencyAddress !== zeroAddress) {
  const spender = ask.evmOrder.conduitKey === OPENSEA_CONDUIT_KEY ? OPENSEA_CONDUIT : SEAPORT;
  const allowance = await wallet.readContract({
    address: ask.currencyAddress,
    abi: erc20Abi,
    functionName: 'allowance',
    args: [account.address, spender],
  });
  if (allowance < BigInt(ask.price)) {
    const hash = await wallet.writeContract({
      address: ask.currencyAddress,
      abi: erc20Abi,
      functionName: 'approve',
      args: [spender, BigInt(ask.price)],
    });
    await wallet.waitForTransactionReceipt({ hash });
  }
}

const { getOrderSaleCalldata } = await graphql<{ getOrderSaleCalldata: Hex }>(
  `query ($orderId: Int64!, $nftId: Int!, $taker: Address!) {
    getOrderSaleCalldata(orderIdInt64: $orderId, nftId: $nftId, taker: $taker)
  }`,
  { orderId: Number(ask.id), nftId, taker: account.address },
);
const hash = await wallet.sendTransaction({
  to: ask.marketPlaceAddress,
  data: getOrderSaleCalldata,
  value: ask.currencyAddress === zeroAddress ? BigInt(ask.price) : 0n,
});
const receipt = await wallet.waitForTransactionReceipt({ hash });
if (receipt.status !== 'success') throw new Error('Purchase reverted');
```

The API refuses the calldata with `ORDER_NOT_AVAILABLE` for a listing that is no longer active or has expired. A listing that sells or is cancelled between the call and the transaction makes the transaction revert.

## Cancelling a Listing

Listings always cancel onchain: `cancelTradeOrders` returns them in `onChainOrderIds`, with the Seaport cancel to send in `cancelOrdersCalldata`, and `getCancelOrdersCalldata(maker, orderIds)` builds the same transaction. Send `calldata` to `marketPlaceAddress` from the seller's wallet; the listing is cancelled once the transaction is mined. See [Cancelling Orders](/trading-api/cancelling-orders/).

```ts
const { offChainOrderIds, transactions } = await gondi.cancelOrders({ orderIds: [Number(listing.id)] });
for (const transaction of transactions) await transaction.waitTxInBlock();
console.log(offChainOrderIds);
```

Moving the NFT out of the wallet marks the listing `Inactive`, but the signed Seaport order stays valid until it expires. Cancel it to be sure it can never fill.
