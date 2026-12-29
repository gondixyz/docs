---
title: "How to Buy and Sell NFTs on GONDI"
description: "Sell an NFT on GONDI by listing it or accepting an offer, and buy one at its price, with a loan or with an offer of your own. Steps and fees for each."
sidebar:
  label: "Buy & Sell on GONDI"
---

GONDI is an NFT marketplace with lending built in. You can sell an NFT by listing it at your price or by accepting an offer, and buy one by paying its price, buying it with a loan, or making an offer. Trades settle onchain from your own wallet.

## Selling on Gondi

### List an NFT for Sale

1. Go to [gondi.xyz](https://www.gondi.xyz) and connect the wallet that holds the NFT.
2. Open the NFT from your profile and click `List for sale`.
3. Enter your price and choose the currency.
4. Choose when the listing expires.
5. Choose the listing type: `Public`, `Reserved` or `Off-Market` (see [Listing Types](#listing-types)).
6. Optionally, pay the creator royalty or turn on `List on OpenSea` to show the NFT on both marketplaces.
7. Check `You receive`, which is your price less fees and any royalty, and confirm.
8. Follow the steps in your wallet. The first time you list from a collection, it may ask you to approve the collection, a transaction with a network fee. Signing the listing is free.

The NFT stays in your wallet until it sells. To change or cancel a listing, open the NFT again. Lowering the price usually takes just a signature. Raising it, or cancelling the listing, is an onchain transaction with a network fee.

:::note
CryptoPunks must be wrapped to list on GONDI.
:::

### Accept an Offer

To sell right away, accept an offer that is already open:

1. Open the NFT and look at its buy offers, or click `Accept Top Offer` to take the best one.
2. Check what you receive after fees and royalties.
3. Accept the offer and confirm in your wallet. You pay the network fee, and the sale settles in that transaction.

### Sell an NFT That Backs a Loan

You can sell an NFT while it is collateral for a GONDI loan. When the sale closes, your loan is automatically repaid and any surplus is sent straight to your wallet, in one transaction. A listing's price must cover the debt, and it must expire before the loan is due. See [Sell & Repay](/gondi-v3/sell-and-repay/).

### Listing Types

* **Public**: visible to all buyers.
* **Reserved** (a private listing): only one wallet address, which you choose, can buy it.
* **Off-Market**: a private asking price, without publicly showing the NFT as listed. If a compatible bid meets or exceeds your ask, the sale executes. See [Off-Market Listings](/gondi-v3/off-market-listings/).

## Buying on Gondi

### Buy a Listed NFT

1. Find an NFT on the [For Sale](https://www.gondi.xyz/buy) page, or open a [collection](https://www.gondi.xyz/collections) and look through its items.
2. Open the NFT and check its price, its traits and its past sales.
3. Buy it at the listed price and confirm in your wallet. The NFT arrives in your wallet in the same transaction.

### Buy with a Loan

Pay part of the price now and borrow the rest from GONDI lenders, in the same purchase. The NFT is held in escrow as collateral and moves to your wallet when you repay. If you do not repay, you can lose the NFT and what you paid up front.

1. Open a listed NFT and choose `Buy with Loan`.
2. Choose a loan offer, and check what you pay today, the interest and the due date.
3. Confirm in your wallet.

Buying with a loan is available on eligible NFTs with a loan offer. See [Purchase Bundler](/gondi-v3/purchase-bundler/) for how it works.

### Make an Offer

You can also bid below the listed price, or on an NFT that is not for sale:

1. Open the NFT and choose to make a buy offer. To bid on any NFT of a collection, or on a trait, start from the collection's page.
2. Enter your price and choose when the offer expires.
3. Confirm in your wallet. Offers use tokens such as WETH, so GONDI wraps your ETH first if you need it.

The funds stay in your wallet until an owner accepts. Keep enough balance for the offer, or it cannot be filled.

## Unified Marketplace Liquidity

Gondi aggregates listings from across the ecosystem so you can browse, compare, and buy from one interface:

* **Native Gondi listings**: exclusive inventory including listings from items in loans
* **OpenSea listings**
* **CryptoPunks listings**
* **Tokenworks**

## Fees

| Sale without a loan | Seller fee | Buyer fee |
| --- | --- | --- |
| Public listing | 0.5% | 0% |
| Accepted public offer | 0.5% | 0% |
| Private (Reserved) listing | 0% | 0% |
| Off-Market listing | 2% | 0% |

Selling an NFT that backs a loan, buying with a loan and Stealth Bids have their own fees. See [Protocol Fees](/gondi-v3/protocol-fees/) for the full schedule.

## Advanced Bidding

**Stealth Bidding**

**Exclusive on GONDI.** Place a bid that's completely invisible to everyone except the NFT owner. Your wallet address, balance, and bid history stay hidden.

**Multi-Item Bidding**

Place a single bid that can be filled by *any* NFT from a curated set. Perfect for collectors building positions across multiple items in a collection. Set your price once and let the best seller come to you.

**Trait & Multi-Trait Bidding**

Bid on exactly the attributes you want. Target specific traits (e.g., any CryptoPunk with a "Beanie") or stack multiple trait requirements together (e.g., "Zombie + Earring + Cigarette"). Your offer fills only when an NFT matching every criterion is sold to you.

**Edition Bidding**

Place buy bids on ERC-721 editions.

**Bid Prices**

Bid prices have a set precision: up to 4 decimals below 0.1 WETH, 3 decimals from 0.1 and 2 from 1 WETH. Dollar stablecoins use the same pattern on larger prices: cents below 100, 0.1 from 100 and whole units from 1,000. The [Trading API](/trading-api/placing-bids/#price-steps) has the full table.

## Fee & Royalty Configuration

**Broker Fees**

Power users, OTC desks, and aggregators can route trades through Gondi with built-in broker support:

* Specify a broker wallet address and fee percentage on any sale
* Fees are distributed automatically on settlement, with no manual reconciliation

**Creator Royalties**

Royalties are fully optional and configurable:

* Set custom royalty rates per listing
* Payments flow automatically to creator wallets at settlement
* Honor creator economics on your terms
