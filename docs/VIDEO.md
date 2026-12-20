# Demo video script

Maximum 3:00. Target 2:50. Screen recording with voice, in English.
Aruzhan is a fictional journalist. The letter, the names and the phrases are invented.

**Before recording**
- Testnet only. Browser zoom 125%, notifications off, no other tabs.
- Never show: `.env`, the terminal with the wallet seed, a full owner link in the address bar, personal messages.
- Use a throwaway vault. Every code and card shown on screen must belong to a vault that is already closed when the video is published.
- Record three vaults: one real check-in then silence, one exact cancel, one duress cancel.
- Scenes marked [AI] need Overpay to answer. If it is still down, use the fallback line. Never show test output as a real AI answer.

| Time | On screen | Voice |
|---|---|---|
| 0:00–0:05 | Home page. The line beats, then goes flat and red. The unreadable text turns into a letter. | "When this heartbeat stops, a letter opens." |
| 0:05–0:20 | Title: "Pulse. Aruzhan is a fictional journalist." Scroll to the form. | "Aruzhan is a journalist, and she is fictional. If she disappears, her editor must get one letter. But nobody may know that she set this up, or notice the day she goes quiet." |
| 0:20–0:40 | Write the letter, set the interval, the cancel phrase and the secret alarm. Press "Seal the letter". | "The browser encrypts the letter. Half of the key goes on this printed card, the other half stays on the server. Neither half opens anything alone, and the server never gets the text." |
| 0:40–0:50 | The card with its QR code. Print preview. | "The editor keeps the card. No account and no wallet needed." |
| 0:50–1:15 | Owner page. Pay from a testnet wallet. Cut. The new beat draws itself. | "To say 'I am alive', Aruzhan sends a small shielded Zcash payment. The memo holds a code that works once. I cut the wait for the block here: it took [MEASURED TIME]." |
| 1:15–1:40 | The two-sided panel, then the same transaction on a public testnet explorer. | "This is why it has to be Zcash. The world sees that a transaction exists: its block, time and size. It does not see the sender, the recipient, the amount or the memo. On a public chain, everyone could watch the schedule and see the day it stops." |
| 1:40–2:05 | Two windows side by side: exact cancel and duress cancel. Both say "Processing", then "This vault is cancelled". Then the recipient page of the second one: the letter is open. [AI] | "Someone forces her to cancel. She types a phrase that fits her secret rule. Through Overpay, an AI model recognises it. Her screen says 'cancelled', exactly like a real cancel. But the letter has been released." |
| 2:05–2:20 | First vault after silence: flat red line. The editor scans the card and reads the letter. | "And if she simply goes silent, the editor's card opens the letter. I cut the waiting time here too." |
| 2:20–2:35 | Tick the consent box, press the button, show three drafts labelled "AI draft, check before publishing". [AI] | "Only now, and only with consent, the text goes to Overpay for a press statement in English, Russian and Kazakh." |
| 2:35–2:50 | The limitations section of the README. | "This is a testnet prototype. You must trust the server to judge silence, and if the AI is down, a duress phrase cannot release the letter. Do not use it in real danger. Pulse: a heartbeat only you can send, and nobody can see." |

**Fallback lines if Overpay is down**
- 1:40: show the exact cancel and the honest status "AI unavailable, vault stays armed". Say: "The AI provider is down today, so the duress check waits. The vault stays armed and nothing is deleted. Our automated tests cover this path with a simulated AI answer."
- 2:20: show the message "AI unavailable. No draft was made." Say: "We show the failure instead of inventing text."

**After recording**
- Replace [MEASURED TIME] with the measured value and say it aloud.
- Check the length: no more than 3:00.
- Watch once for secrets: `.env`, owner links, the seed, personal data.
