# Pulse

A heartbeat only you can send and nobody can see. When it stops, your letter opens.

Zcash Build Weekend. Category I: Payments, Finance & Commerce. Challenge: Overpay "Open for Business".

**Testnet prototype. Do not rely on it in real danger.**

## 7. Project Limitations

Read these first.

- The server decides when silence has happened. A dishonest or broken server can release half B early, or never.
- Whoever holds both the card and half B can read the letter.
- Cancelling removes the ciphertext and half B from our storage. It is not forensic erasure.
- **If the AI is unavailable, a duress phrase cannot release the letter.** The vault stays closed, deletes nothing and retries until the AI answers. While that cancel is pending, silence does not release the letter either.
- A wrong AI answer on a duress phrase cannot be undone.
- The duress rule is stored readable on our server, and it is sent with the phrase to Overpay and the model provider. An exact cancel phrase never goes to the AI.
- The cancel phrase reaches the server once when the vault is created; only a salted scrypt hash is stored. Later it travels inside a shielded memo, which the server can read.
- If an AI check takes longer than 30 seconds while the AI is marked available, a careful observer could tell a duress cancel from an exact one by its duration.
- The server holds the wallet seed and the check-in secrets, so it sees every check-in. The public chain does not.
