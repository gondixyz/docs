---
title: "Refinancing"
---

## What is Refinancing? Refinancing = Automatic Better Deal

Refinancing lets any lender take over your existing loan by offering significantly better terms. **You don't need to do anything** - if someone offers better terms that meet the requirements, your loan automatically improves.

**Key Point**: Unlike renegotiation (which requires your approval), refinancing happens automatically because it only allows strictly better terms for you.

## How Refinancing Works

1. **Any lender** can refinance your active loan (during allowed periods)
2. **New lender** must offer at least 10% better APR (20% → 18% or better)
3. **New lender fronts payment** - pays original lender full principal + all accrued interest to date
4. **Automatic switch** - your loan terms improve instantly, no action needed
5. **You repay everything** - when you repay, the new lender gets back what they fronted plus their own accrued interest

**Important**: The new lender doesn't lose the interest they pay to the original lender - you'll repay them that amount plus their own interest when the loan matures.

## Refinancing Requirements

**APR Improvement**: Must be at least 10% better than current rate

* Example: 20% APR → must improve to 18% APR or lower

**Principal**: Can be increased (you get the extra amount) but cannot be decreased

**Due Date**: Can be extended but cannot be shortened

**Tranches**: In GONDI V3, individual tranches can be refinanced separately

## Refinancing Lock-ups

**When you CAN'T refinance**:

* **Start lock-up**: the first 15% of the time left on the loan, counted from when a tranche was funded or last refinanced
* **End lock-up**: the last 15% of the loan's duration, counted from its start or its last [renegotiation](/gondi-v3/renegotiations/)

**What resets them**: Each refinancing restarts the start lock-up of the tranches it refinances, based on the time left on the loan. It does not reset the end lock-up: only a renegotiation, which the borrower accepts, does.

**Example**:

* Original loan: 30 days
* Lock-up periods: First 4.5 days and last 4.5 days
* If refinanced on day 10: New start lock-up for 15% of remaining 20 days = 3 days. The end lock-up stays the last 4.5 days of the loan

## Private Offers (GONDI V3.2)

GONDI V3.2 adds **Private Offers**: a lender can disable refinancing when creating an offer — see [Offer Options](/gondi-v3/loan-offers/#offer-options).

* **Loans funded by a Private Offer can never be refinanced**, at any point in the loan. No lender can refinance them, in full or in part.
* The borrower can still repay, or renegotiate out by accepting a new offer.
* Private Offers are available on Ethereum, where their loans live on the [Multi Source Loan V3.2](/gondi-v3/protocol-contracts/#ethereum) contract. Every other offer keeps the refinancing rules above.

## Refinancing Example

**Original Loan (April 1st)**:

* Principal: 10 WETH
* APR: 20%
* Due: April 30th (30 days)

**Refinanced (April 10th)**:

* Principal: 10 WETH (same)
* APR: 20% → 14% (30% improvement ✓)
* Due: April 30th (same)

**What happens**:

* New lender fronts payment to original lender: 10 WETH + 0.0548 WETH interest (10 days at 20%)
* Your loan now accrues at 14% instead of 20%
* You save money automatically

**Final repayment (April 20th)**:

* You pay total: 10 WETH principal + 0.0931 WETH interest
* **Interest breakdown**:
  * 0.0548 WETH: Repays what new lender fronted to original lender
  * 0.0383 WETH: New interest owed to new lender (10 days at 14%)
* **Result**: Original lender gets 0.0548 WETH, new lender gets 0.0383 WETH + gets back their 0.0548 WETH advance
