# Security Policy

## Scope

This project includes a Stellar/Soroban smart contract and a web application that connects to user wallets. Security reports may include:

- Unauthorized contract actions or incorrect authorization checks
- Asset, NFT, or ownership accounting errors
- Wallet connection or transaction-signing vulnerabilities
- Authentication, session, or access-control bypasses
- Exposure of secrets or sensitive user data
- Dependency or build-chain vulnerabilities that affect this project

## Reporting a vulnerability

Please do **not** disclose suspected vulnerabilities in a public issue or pull request.

Use GitHub's **Report a vulnerability** option in the repository's Security tab if private vulnerability reporting is enabled. If it is unavailable, contact the repository owner privately through their GitHub profile and ask for a secure reporting channel.

When reporting, include:
- A concise description and affected component or commit
- Impact and realistic conditions required to reproduce it
- A minimal reproduction using testnet or local development
- Any suggested mitigation, if known

Do not include real private keys, seed phrases, passwords, or other secrets in a report. Never test against accounts or assets you do not own or have permission to use.

## Disclosure

Please allow the maintainers time to investigate and prepare a fix before publishing technical details. We will coordinate a disclosure timeline with the reporter based on severity and remediation complexity.

## Safety

The project is experimental and uses Stellar testnet deployments. Do not treat it as audited or production-ready, and do not use real funds or valuable assets while testing.
