---
title: "Sign In With Ethereum"
description: "Exchanges a signed Sign-In with Ethereum message for a session token."
---

| | |
| --- | --- |
| Mutation | `signInWithEthereum` |
| Endpoint | `POST https://api.gondi.xyz/graphql` |
| Sign-in | Not needed |

Exchanges a signed [Sign-In with Ethereum](https://eips.ethereum.org/EIPS/eip-4361) message for a session token. Send the token as `Authorization: Bearer <token>` on every call that publishes, cancels or fills an order. The token is valid for 60 days; sign in again when a call answers `UNAUTHORIZED`. The message must follow the exact format under [Signing In](/trading-api/getting-started/#signing-in).

## Arguments

| Name | Type | Description |
| --- | --- | --- |
| `siweInput.message` | `String!` | The SIWE message, carrying the nonce from `generateSignInNonce` |
| `siweInput.signature` | `Signature!` | The wallet's `personal_sign` signature of the message |

## Request

```graphql
mutation SignInWithEthereum($siweInput: SiweInput!) {
  signInWithEthereum(siweInput: $siweInput)
}
```

Variables:

```json
{
  "siweInput": {
    "message": "gondi.xyz wants you to sign in with your Ethereum account:\n0xYourChecksummedWalletAddress\n\nSign in with Ethereum to the app.\n\nURI: https://api.gondi.xyz/graphql\nVersion: 1\nChain ID: 1\nNonce: k3Jd9QwT2xLmV8pZ\nIssued At: 2026-11-04T17:00:00.000Z",
    "signature": "0x…"
  }
}
```

With curl:

```bash
curl https://api.gondi.xyz/graphql \
  -H 'content-type: application/json' \
  --data @- <<'EOF'
{
  "query": "mutation SignInWithEthereum($siweInput: SiweInput!){signInWithEthereum(siweInput: $siweInput)}",
  "variables": {
    "siweInput": {
      "message": "gondi.xyz wants you to sign in with your Ethereum account:\n0xYourChecksummedWalletAddress\n\nSign in with Ethereum to the app.\n\nURI: https://api.gondi.xyz/graphql\nVersion: 1\nChain ID: 1\nNonce: k3Jd9QwT2xLmV8pZ\nIssued At: 2026-11-04T17:00:00.000Z",
      "signature": "0x…"
    }
  }
}
EOF
```

## Response

```json
{
  "data": {
    "signInWithEthereum": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.…"
  }
}
```

## Response Fields

| Field | Type | Description |
| --- | --- | --- |
| `signInWithEthereum` | `String` | The session token, a JWT valid for 60 days. Send it as `Authorization: Bearer <token>`. |
