# NovaPaws

[![CI](https://github.com/AyinkxLab/novapaws/actions/workflows/ci.yml/badge.svg)](https://github.com/AyinkxLab/novapaws/actions/workflows/ci.yml)

Generative dog NFTs on Stellar, minted by a Soroban smart contract and browsed in a React front end.

The contract is a small non-fungible token: an admin mints tokens to an address, holders transfer or approve them, and every token gets a URI picked from a fixed set of dog portraits at mint time. The front end connects to Freighter, shows the token carousel, and drives the wallet flow.

> **Status:** this is a hackathon-era codebase that has not been redeployed since the Soroban Futurenet shut down, so the front end does not reach a live contract today. Redeploying the contract and modernising the SDK is tracked in the issue tracker.

## Layout

```
contracts/            Soroban NFT contract (Rust, soroban-sdk 0.4.3)
  src/contract.rs     entry points: mint, mint_next, xfer, appr, burn, metadata
  src/balance.rs      balances and supply
  src/metadata.rs     name, symbol, token URI selection
  src/test.rs         contract tests
src/                  React front end (Vite, Mantine, Freighter)
  components/         carousel, mint button, wallet menu
  hooks/              contract reads, wallet context
public/images/        the nine portrait images tokens are minted from
rpc.sh                local Stellar quickstart node for contract development
```

## Stack

| Layer | Choice |
| --- | --- |
| Contract | Rust, `soroban-sdk` 0.4.3, `soroban-auth` |
| Front end | React 18, Vite 4, Mantine 5, TypeScript |
| Chain access | `soroban-client` 0.3, `@stellar/freighter-api` 1.3 |

## Contract interface

| Function | Purpose |
| --- | --- |
| `initialize(admin, name, symbol)` | One-time setup; panics if already initialised |
| `mint(admin, nonce, to, id)` | Admin mints a specific id to an address |
| `mint_next()` | Caller mints the next id once per address |
| `xfer(from, nonce, to, id)` | Transfer an owned token |
| `xfer_from(spender, from, to, nonce, id)` | Transfer using an approval |
| `appr(owner, nonce, operator, id)` | Approve one operator for one token |
| `appr_all(owner, nonce, operator, approved)` | Approve an operator for every token |
| `burn(admin, nonce, id)` | Admin burns a token |
| `owner(id)`, `balance(owner)`, `token_uri(id)`, `name()`, `symbol()` | Reads |

Each signed state change takes a nonce and a `Signature`, which the contract verifies before writing. See [Authentication](#authentication) for exactly what the client must sign.

## Authentication

The contract predates `Address::require_auth`, so authorisation is explicit: a state-changing entry point takes a `soroban_auth::Signature` plus the caller's expected nonce, and the contract checks both the identifier and a signed payload before it writes anything.

### Nonces

A nonce is stored per `soroban_auth::Identifier` (ed25519 public key, account id or contract id), starting at `0`.

- Every signed call must pass the current nonce and the contract increments it after a successful call.
- Read it with `nonce(id)` before signing; the contract rejects a nonce that is not exactly the stored value (`"incorrect nonce"`), so two calls signed with the same nonce cannot both succeed.
- `Signature::Invoker` is the exception: the invocation itself authenticates the caller, no nonce is stored, and the `nonce` argument must be `0` (`"nonce should be zero for Invoker"`).
- `Signature::Account` and `Signature::Ed25519` carry a real signature over the payload described below.

### Signature payload

An ed25519 (or account) signature is over the serialised `SignaturePayload::V0`:

| Field | Value |
| --- | --- |
| `name` | The procedure symbol, e.g. `symbol!("mint")` |
| `contract` | The deployed contract id |
| `network` | `env.ledger().network_passphrase()` |
| `args` | The argument tuple listed below, including the signer's identifier and the nonce |

Sign the whole payload, never the arguments alone. The identifier in the payload is derived from the `Signature` itself, so a signature made for one identifier cannot be submitted as another. The contract passes the same symbol and tuple to `soroban_auth::verify`, so a signature made for one procedure (or with different arguments) fails even if the nonce is correct.

A worked `mint` call, mirroring `contracts/src/testutils.rs`:

```rust
let admin_id = to_ed25519(&env, &admin);          // the signer's Identifier
let nonce = client.nonce(&admin_id);              // read the current nonce
let args = (admin_id.clone(), &nonce, &to, id).into_val(&env);

let payload = SignaturePayload::V0(SignaturePayloadV0 {
    name: symbol!("mint"),
    contract: contract_id.clone(),
    network: env.ledger().network_passphrase(),
    args,
});

let auth = Signature::Ed25519(Ed25519Signature {
    public_key: admin.public.to_bytes().into_val(&env),
    signature: admin.sign(payload).unwrap().into_val(&env),
});

client.mint(&auth, &nonce, &to, &id);             // the same nonce is passed again
```

### Tuples per entry point

The tuple order is the order used in `contracts/src/testutils.rs`, which is the order the contract verifies. It is not always the entry point's parameter order — `xfer_from` takes `nonce` after `to` but signs it second.

| Entry point | Signed tuple |
| --- | --- |
| `set_admin(admin, nonce, new_admin)` | `(admin_id, nonce, new_admin)` |
| `appr(owner, nonce, operator, id)` | `(owner_id, nonce, operator, id)` |
| `appr_all(owner, nonce, operator, approved)` | `(owner_id, nonce, operator, approved)` |
| `xfer(from, nonce, to, id)` | `(from_id, nonce, to, id)` |
| `xfer_from(spender, from, to, nonce, id)` | `(spender_id, nonce, from, to, id)` |
| `mint(admin, nonce, to, id)` | `(admin_id, nonce, to, id)` |
| `burn(admin, nonce, id)` | `(admin_id, nonce, id)` |

`mint_next()` is the odd one out. It takes no `Signature` and no nonce: it mints to `env.invoker()` directly, so the transaction source account is the minter. Each address can call it once (`"already minted"`), which is why there is no nonce to coordinate.

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck    # tsc --noEmit
npm run build        # production bundle in dist/
```

The contract needs a Rust toolchain from the soroban-sdk 0.4.3 era (Rust 1.70 is what CI uses):

```bash
cd contracts
cargo fmt --all -- --check
cargo clippy --all-targets -- -D warnings
cargo test
cargo build --target wasm32-unknown-unknown --release
```

`rpc.sh` starts a local quickstart node on port 8000 if you want to deploy against a private network.

## Checks in CI

Every push and pull request runs three jobs: TypeScript type check plus production build, the contract's format check, clippy, tests and wasm build, and a gitleaks secret scan.

## Contributing

Issues are labelled by area and difficulty; `good first issue` marks the ones that do not need contract or wallet knowledge.

## License

MIT. See [LICENSE.md](LICENSE.md).

This project started from [SoroDogs](https://github.com/altugbakan/sorodogs) by Altuğ Bakan, used under the MIT License. The upstream licence and copyright notice are kept verbatim.
