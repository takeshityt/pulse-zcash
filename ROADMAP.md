# Roadmap

Built in this order, only after GATE 4, and only if a feature can be finished and tested before the code freeze.
Anything not built stays here.

- **F2. Proof of life.** The recipient sees "alive, last signal N min ago"; the world sees nothing. Needs a separate account per vault: a full viewing key of a shared wallet would show every vault's payments and memos.
- **F3. Funds release.** On release, send TAZ to a shielded address set by the owner. Only after an outgoing testnet transaction is proven. Operation recorded on disk before sending, one idempotency key per vault, testnet only.
- **F4. Threshold recipients, 2 of 3.** With a reviewed Shamir library, never our own cryptography.

## Will not build
Mainnet, accounts, notifications, custody of real funds, trustless release.
