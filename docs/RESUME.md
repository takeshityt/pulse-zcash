# Resume after a restart or sleep

Run from the project folder. Nothing here reads or prints secrets.

1. `git status --short` should show only `.claude/`.
2. Server: `nohup node --env-file=.env src/main.js >> data/server.log 2>&1 & echo $! > data/server.pid`
3. Payment watcher: `nohup node --env-file=.env scripts/watch.js >> data/watch.log 2>&1 & echo $! > data/watch.pid`
4. Keep the Mac awake: `caffeinate -dims -w $(cat data/server.pid) &`. This does not help if the lid is closed.
5. Both wallets: `node --env-file=.env scripts/owner-wallet.js balance`
6. Status: http://localhost:3000/api/status . The server checks Overpay every 2 minutes.

Time asleep is added to every deadline, so letters open later, never earlier.
Testnet transactions: `docs/NOTES.md`. Overpay attempts: `docs/OVERPAY_PROOF.md`.
