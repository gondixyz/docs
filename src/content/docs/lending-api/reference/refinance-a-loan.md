---
title: "Refinance a Loan"
description: "Takes over a running loan as a lender, at better terms for its borrower, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.refinanceFullLoan` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the new lender's wallet |

A lender [takes over a running loan](/gondi-v3/refinancing/) at a better APR, without asking the borrower. To change a loan's terms with its borrower's agreement, see [Renegotiate a Loan](/lending-api/reference/renegotiate-a-loan/).

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup) and `loadLoan` from [Repay a Loan](/lending-api/reference/repay-a-loan/#load-the-loan).

## What the Contract Accepts

The contract accepts a takeover only when it is better for the borrower on every count:

* an APR at least 10% lower than every tranche's: from 20%, 18% or less;
* at least the same principal, with no origination fee. A higher principal must still cost at least 10% less interest a year;
* an end no earlier than the loan's;
* outside the [lock-ups](/gondi-v3/refinancing/#refinancing-lock-ups), and not a [Private Offer](/gondi-v3/loan-offers/#offer-options)'s loan.

## Take Over the Loan

The new lender pays the old lenders their principal and interest, and gets that interest back when the loan is repaid. Approve the currency to the loan contract, for `repayment` and a margin, then:

```ts
const { id, loan, loanId, endTime } = await loadLoan('0xf41b389e0c1950dc0b16c9498eae77131cc08a56.52622');

const lockup = await gondi.getRemainingLockupSeconds({ loan });
if (lockup > 0) throw new Error(`Locked for another ${lockup} seconds`);

const now = BigInt(Math.floor(Date.now() / 1_000));
const lowestAprBps = loan.tranche
  .map(({ aprBps }) => aprBps)
  .reduce((lowest, aprBps) => (aprBps < lowest ? aprBps : lowest));

const offer = await gondi.makeRefinanceOffer({
  contractAddress: loan.contractAddress,
  skipSignature: true, // The lender sends the transaction, so there is nothing to sign.
  renegotiation: {
    loanId: id,
    principalAmount: loan.principalAmount,
    aprBps: (lowestAprBps * 9n) / 10n, // 10% below the lowest of the tranches.
    feeAmount: 0n,
    duration: endTime - now + 3_600n, // To the end of the loan, with an hour's margin.
    expirationTime: now + 3_600n,
    trancheIndex: loan.tranche.map(() => 0n), // The whole loan: one 0n per tranche.
    requiresLiquidation: false,
    strictImprovement: true,
  },
});

const { waitTxInBlock } = await gondi.refinanceFullLoan({ offer, loan, loanId });
const { loanId: newLoanId } = await waitTxInBlock();
```

## Errors

| Error | Cause |
| --- | --- |
| `InvalidLoanError` | The loan changed since it was read: load it again |
| `LoanLockedError`, `TrancheCannotBeRefinancedError` | The loan is in a lock-up |
| `LenderRefinanceDisabledError` | The loan came from a Private Offer |
| `TRANSFER_FROM_FAILED` | The wallet that pays is short of the currency or of its approval |
