# Demo video script

Maximum 3:00. Target 2:45. Screen recording, in English. The voice is made with text to speech in CapCut.
Aruzhan is a fictional journalist. The letter, the names and the phrases are invented.

## How to make the voice
- Paste one scene at a time, so each clip can be moved to fit the picture.
- Use one calm voice at normal speed. Leave half a second of silence between scenes.
- Listen to these words: Pulse, Zcash, Aruzhan, Overpay, Kazakh. If one sounds wrong, change only the spelling in the voice text: "Zee cash", "Ah-roo-zhan", "Over pay". Keep the correct spelling in the subtitles.
- If the video is longer than 3:00, speed up the pictures first, not the voice.

## Before recording
- Testnet only. Browser zoom 125%, notifications off, no other tabs.
- Never show: `.env`, the terminal with the wallet seed, `data/demo-links.html`, a full owner link in the address bar, personal messages.
- Every code and card on screen must belong to a throwaway vault that is closed when the video is published.
- `npm run demo` prepares three vaults: armed, released after real silence, and two of three cards.
- Also needed: one real check-in, one exact cancel, one duress cancel.
- Scenes marked [AI] need Overpay to answer. If it is down, use the replacement lines. Never show test output as a real AI answer.

## Scenes

### 1. Opening, 0:00 to 0:10
**Screen:** Home page. The green line beats, goes flat and red, the sample letter opens. "Play the example" repeats it.

> A heartbeat only you can send.
> When it stops, your letter opens.
> This is Pulse.

### 2. The problem, 0:10 to 0:27
**Screen:** Title text: "Aruzhan is a fictional journalist." Scroll down to the empty letter.

> Meet Aruzhan. She is a journalist, and she is fictional.
> If she disappears, her editor must get one letter.
> But nobody may know that she prepared it.
> And nobody may notice the day she goes quiet.

### 3. Sealing, 0:27 to 0:47
**Screen:** Write the letter. Set the rhythm, the cancel phrase and the secret alarm. Press "Seal the letter". Show the envelope card and the print preview.

> She writes the letter, and her browser encrypts it.
> Half of the key goes on this printed card. The other half stays on the server.
> One half alone opens nothing.
> The server never sees the text.

### 4. The heartbeat, 0:47 to 1:09
**Screen:** Owner page: the countdown and the line. Pay from a testnet wallet. Cut. The new beat draws itself and the countdown jumps.

> To say "I am alive", she sends a tiny Zcash payment.
> It carries a secret code that works only once.
> I cut the waiting time here. It took about a minute.
> Her heart beats again, and the countdown starts over.

### 5. Why Zcash, 1:09 to 1:34
**Screen:** "Your last check-in, seen from both sides". Then the same transaction on a public testnet explorer.

> Why Zcash? Look at both sides.
> The world sees that a transaction exists. It sees the block, the time and the size.
> The sender is hidden. The recipient is hidden. The amount and the message are hidden too.
> On a public chain, everyone could watch her schedule, and see the day it stops.

### 6. Under pressure, 1:34 to 2:00 [AI]
**Screen:** Two windows side by side. Click the quiet link "Cancel this vault" in both. Left: the exact phrase. Right: a phrase that fits the secret rule. Both end with "This vault is cancelled". Then the recipient page of the right one: the envelope opens.

> Now someone forces her to cancel.
> She types a different phrase, one that fits her secret rule.
> Through Overpay, an artificial intelligence model recognises the alarm.
> Her screen says "cancelled", exactly like a real cancel.
> But the letter has been released.

### 7. Silence, 2:00 to 2:14
**Screen:** Released vault: the flat red line. Then the recipient page: the envelope opens and the letter appears.

> And if she simply goes silent, the line goes flat.
> Her editor scans the card, and the envelope opens.
> I cut the waiting time here too.

### 8. Press statement, 2:14 to 2:27 [AI]
**Screen:** Tick the consent box, press the button, show three drafts labelled "AI draft, check before publishing".

> Only now, and only with consent, Overpay helps again.
> It drafts a press statement in English, Russian and Kazakh.

### 9. Honest ending, 2:27 to 2:45
**Screen:** The limitations section of the README. Last picture: the beating line.

> This is a prototype on the Zcash test network.
> You must trust the server to notice the silence.
> Please do not use it in real danger.
> Pulse. A heartbeat only you can send, and nobody else can see.

## Replacement lines if Overpay is down

**Scene 6.** Show one exact cancel and the status "AI unavailable, vault stays armed".

> Now someone forces her to cancel.
> She can type a phrase that fits her secret rule.
> Then the letter is released, while her screen says "cancelled".
> Today the model provider is down, so this check has to wait.
> The vault stays armed, and nothing is deleted.
> We tested this path with a simulated answer.

**Scene 8.** Show the message "AI unavailable. No draft was made".

> With consent, Overpay can draft a press statement in three languages.
> Today the provider is down. We show the failure, and we invent nothing.

## After recording
- Scene 4 says "about a minute": the recorded check-in was seen in a block 50 seconds after sending, and the cut removes 71 seconds in total.
- Check that the length is 3:00 or less.
- Watch once for secrets: `.env`, owner links, the seed, personal data.
