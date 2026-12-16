---
title: "Repay a Loan"
description: "Repays a loan and gets the NFT back, with the SDK."
---

| | |
| --- | --- |
| SDK call | `gondi.repayLoan` |
| Runs | A transaction on the [loan contract](/gondi-v3/protocol-contracts/), sent by the wallet |

Repays a loan: the principal plus the interest accrued so far move from the borrower's wallet to the lenders, and the NFT comes back. It works at any time before the loan's `endDate`, and reverts after it, when the loan has [defaulted](/gondi-v3/liquidations-buyouts-and-auctions/).

The snippets use the client from [SDK Setup](/developers/getting-started/#sdk-setup), with the borrower's wallet.

## Load the Loan

The contract stores only a hash of each loan, so every transaction on one passes the loan's full terms, exactly. This reads them from the API, by the loan's `id` from [List Loans](/lending-api/reference/list-loans/):

```ts
import type { Address } from 'viem';

const LOAN_QUERY = `query Loan($address: String!, $loanId: Int!) {
  getLoanById(address: $address, loanId: $loanId) {
    ... on MultiSourceLoan {
      id loanId address borrowerAddress principalAddress principalAmount repayment
      startTime contractStartTime endDate duration protocolFee lenderRefinanceDisabled
      nft { tokenId collection { contractData { contractAddress } } }
      sources { loanId lenderAddress principalAmount seniorPrincipalAmount accruedInterest startTime aprBps }
    }
  }
}`;

const unixSeconds = (date: string) => BigInt(Math.floor(Date.parse(date) / 1_000));

/** Reads a loan by its GONDI id, in the shape the SDK's transactions take. */
async function loadLoan(id: string) {
  const [address, number] = id.split('.');
  const response = await fetch('https://api.gondi.xyz/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query: LOAN_QUERY, variables: { address, loanId: Number(number) } }),
  });
  const { data, errors } = await response.json();
  if (errors) throw new Error(errors[0].message);
  const node = data.getLoanById;
  if (!node) throw new Error(`No loan ${id}`);

  return {
    id: node.id as string,
    loanId: BigInt(node.loanId), // The current onchain id, not the number in `id`.
    repayment: BigInt(node.repayment), // Principal and interest as of now.
    endTime: unixSeconds(node.endDate),
    loan: {
      contractAddress: node.address as Address,
      borrower: node.borrowerAddress as Address,
      nftCollateralAddress: node.nft.collection.contractData.contractAddress as Address,
      nftCollateralTokenId: BigInt(node.nft.tokenId),
      principalAddress: node.principalAddress as Address,
      principalAmount: BigInt(node.principalAmount),
      startTime: unixSeconds(node.startTime),
      contractStartTime: unixSeconds(node.contractStartTime),
      duration: BigInt(node.duration),
      protocolFee: BigInt(node.protocolFee),
      lenderRefinanceDisabled: node.lenderRefinanceDisabled as boolean,
      tranche: (node.sources as any[]).map((source) => ({
        loanId: BigInt(source.loanId),
        floor: BigInt(source.seniorPrincipalAmount ?? 0),
        principalAmount: BigInt(source.principalAmount),
        lender: source.lenderAddress as Address,
        accruedInterest: BigInt(source.accruedInterest),
        startTime: unixSeconds(source.startTime),
        aprBps: BigInt(source.aprBps),
      })),
    },
  };
}
```

Use it rather than the loans `gondi.loans()` returns: those leave out `contractStartTime` and the tranches' `floor`, so a transaction on a renegotiated or refinanced loan, or on one with several tranches, reverts with `InvalidLoanError`.

A refinance changes a loan's terms and its `loanId`, and a lender can refinance at any moment, so load the loan right before the transaction.

## Approve the Currency

The contract pulls the repayment from the wallet, in the currency of the loan. Interest grows every second until the transaction lands, so approve a little more than `repayment`:

```ts
const { loan, loanId, repayment } = await loadLoan('0xf41b389e0c1950dc0b16c9498eae77131cc08a56.52622');

const spending = {
  tokenAddress: loan.principalAddress,
  amount: (repayment * 101n) / 100n,
  to: loan.contractAddress,
};
if (!(await gondi.isApprovedToken(spending))) {
  const approval = await gondi.approveToken(spending);
  await approval.waitTxInBlock();
}
```

## Repay

```ts
const { waitTxInBlock } = await gondi.repayLoan({ loan, loanId });
await waitTxInBlock();
```

Interest accrues by the second on each tranche's principal, at its own APR. There is no penalty for repaying early.

## Repay Right After Borrowing

The `loan` that `emitLoan` returns works too, until the loan is refinanced or renegotiated. Add its start time:

```ts
const { loan: taken, loanId: takenId } = await emitted.waitTxInBlock(); // emitted: what gondi.emitLoan returned.
await gondi.repayLoan({ loan: { ...taken, contractStartTime: taken.startTime }, loanId: takenId });
```

## Errors

| Error | Cause |
| --- | --- |
| `InvalidLoanError` | The loan's terms or `loanId` are not the contract's current ones: it was refinanced, renegotiated or repaid. Load it again |
| `LoanExpiredError` | The loan is past its due date |
| `TRANSFER_FROM_FAILED` | The wallet is short of the currency, or has not approved enough of it to the loan contract |
