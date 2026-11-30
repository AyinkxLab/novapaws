# Contributors

Novapaws exists because people took an issue and sent a pull request. Everyone below did, and their work is in `main` — some of it merged directly, some of it carried over when the contract was rewritten for Soroban SDK 22.

| Contributor | Contribution |
|:--|:--|
| [@Ayinkx](https://github.com/Ayinkx) | Project maintainer — contract rewrite, front end, deployment |
| [@jiggy-techy](https://github.com/jiggy-techy) | Token art derived from the token id alone, so a minter cannot steer the image by choosing when to mint ([#37](https://github.com/AyinkxLab/novapaws/pull/37) → [#40](https://github.com/AyinkxLab/novapaws/pull/40)) |
| [@arike-tech](https://github.com/arike-tech) | `approve_all` publishes the approval flag so indexers see both owner and operator ([#38](https://github.com/AyinkxLab/novapaws/pull/38)) |
| [@Hey-Yetunde](https://github.com/Hey-Yetunde) | `burn` rejects tokens that do not exist instead of trapping ([#36](https://github.com/AyinkxLab/novapaws/pull/36)) |
| [@olatechy0](https://github.com/olatechy0) | Dedicated `NextId` counter for minted token ids ([#35](https://github.com/AyinkxLab/novapaws/pull/35)) |
| [@Classictowo](https://github.com/Classictowo) (Oyekola Aminat Abiodun) | Documentation of the token auth flow ([#34](https://github.com/AyinkxLab/novapaws/pull/34)) |
| [@olaams-tech](https://github.com/olaams-tech) | Signature-payload verification for token operations ([#33](https://github.com/AyinkxLab/novapaws/pull/33)) |
| [@Savvy-B19](https://github.com/Savvy-B19) | Dependency audit that surfaced the unused `bignumber.js` requirement ([#31](https://github.com/AyinkxLab/novapaws/pull/31)) |
| [@Gbolahan088](https://github.com/Gbolahan088) | Mint button surfaces in-flight and failed mints instead of hanging ([#30](https://github.com/AyinkxLab/novapaws/pull/30)) |
| [@Ayinkx01](https://github.com/Ayinkx01) | Contract, RPC and network config from environment variables ([#29](https://github.com/AyinkxLab/novapaws/pull/29)) |
| [@Yemmy88](https://github.com/Yemmy88) | Migration to `@stellar/stellar-sdk` ([#28](https://github.com/AyinkxLab/novapaws/pull/28)) |
| [@awwaumuhammed-star](https://github.com/awwaumuhammed-star) | Bounded the token id scan instead of reading forever ([#22](https://github.com/AyinkxLab/novapaws/pull/22)) |
| [@johnvin489-cloud](https://github.com/johnvin489-cloud) | Loading and error states for contract reads ([#21](https://github.com/AyinkxLab/novapaws/pull/21)) |

Several of these arrived before the Soroban SDK 22 rewrite, when the contract still used the old auth interface. Their pull requests could not merge as-is, but the behaviour they proposed lives on in `main` today. The full discussion is on each linked pull request.

## Adding yourself

Send a pull request that does real work — a fix, a test, a doc page, a review that changes the code. Once it is merged, add your row here in the same PR, or open a follow-up one. There is no other bar.

Welcome aboard.
