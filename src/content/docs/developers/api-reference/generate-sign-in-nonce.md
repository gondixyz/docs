---
title: "Generate Sign-In Nonce"
description: "Returns a one-time nonce for a wallet, the first step of Signing In."
prev:
  label: "API Reference"
---

| | |
| --- | --- |
| Mutation | `generateSignInNonce` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Not needed |

Returns a one-time nonce for a wallet, the first step of [Signing In](/developers/getting-started/#signing-in). The wallet signs a Sign-In with Ethereum message carrying it, and `signInWithEthereum` exchanges that signature for a session token. Each call replaces the wallet's previous nonce.

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `nonceInput.walletAddress` | `Address!` | The wallet signing in, EIP-55 checksummed |
| `nonceInput.blockchain` | `String` | `ETHEREUM` |

## Request

```graphql
mutation GenerateSignInNonce($nonceInput: NonceInput!) {
  generateSignInNonce(nonceInput: $nonceInput)
}
```

Variables:

```json
{
  "nonceInput": {
    "walletAddress": "0xYourChecksummedWalletAddress",
    "blockchain": "ETHEREUM"
  }
}
```

With curl:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  --data @- <<'EOF'
{
  "query": "mutation GenerateSignInNonce($nonceInput: NonceInput!){generateSignInNonce(nonceInput: $nonceInput)}",
  "variables": {
    "nonceInput": {
      "walletAddress": "0xYourChecksummedWalletAddress",
      "blockchain": "ETHEREUM"
    }
  }
}
EOF
```

## Response

```json
{
  "data": {
    "generateSignInNonce": "k3Jd9QwT2xLmV8pZ"
  }
}
```

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `generateSignInNonce` | `String` | The nonce to put in the Sign-In with Ethereum message. Each call replaces the wallet's previous one. |
