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

Each state change takes a nonce and a `Signature`, which the contract verifies before writing.

## Running it

```bash
npm install
cp .env.example .env # then edit the values
npm run dev          # http://localhost:5173
npm run typecheck    # tsc --noEmit
npm run build        # production bundle in dist/
```

### Configuration

The front end has no built-in contract or network defaults: it reads everything from Vite environment variables and throws a startup error naming any variable that is missing. Copy `.env.example` to `.env` and set:

| Variable | Purpose |
| --- | --- |
| `VITE_CONTRACT_ID` | Hex id of the deployed NFT contract |
| `VITE_RPC_URL` | Soroban RPC endpoint (HTTP is only allowed for `http://localhost`) |
| `VITE_NETWORK_PASSPHRASE` | Stellar network passphrase the contract lives on |
| `VITE_FRIENDBOT_URL` | Friendbot base URL, called as `<url>?addr=<address>` |

`.env.example` contains the Futurenet values the app was originally developed against.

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
