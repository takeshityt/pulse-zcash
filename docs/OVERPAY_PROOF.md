# Overpay proof

**No Overpay inference call has succeeded yet.** This file lists real order ids from our Overpay account, so the attempts can be checked. If calls start to succeed, `src/ai.js` adds them to the last table by itself.

No keys, prompts, phrases or answers are stored here.

## What happened on December 20, 2026

- Our first recorded rejection was at 08:44 UTC. Every request since then has been rejected, up to the last row below.
- Overpay accepts the order, then rejects it with the reason code `upstream_unavailable`. Its message is: "The model provider could not serve this request on (model). Nothing was charged. Try again later or pick another model."
- It affects all models we tried, from several providers. We did not find a setting that avoids it.
- Captured amount over all 23 orders below: 0 cents.

The server repeats an availability check every 2 minutes with four models, so there are more attempts than rows. The Overpay order list returned only the 20 newest orders. The three oldest rows were read one by one by order id.

## Rejected orders

| Created (UTC) | Order id | Model | Result |
|---|---|---|---|
| 2026-12-20 08:54:52 | `fbb4e4b7-4cbd-411d-a1ae-d2a71fa99daa` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 08:54:52 | `6f9486ac-24ce-4606-b74a-cde2e9abe7b5` | anthropic/claude-haiku-4.5 | rejected, `upstream_unavailable` |
| 2026-12-20 08:54:52 | `02285046-6a44-47bb-b447-858c1d411d17` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 11:49:47 | `4ac5217e-d98f-4934-8aa7-a0bf4acdcc7f` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 11:49:48 | `3a17ced9-5977-4ae9-a6c1-f80a700f5e69` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |
| 2026-12-20 11:49:48 | `71f18680-262a-43ba-a30c-2ab54797e1a9` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 11:49:50 | `fe657186-1195-478a-b69c-3f80b0fda729` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |
| 2026-12-20 12:03:41 | `2c8ca989-8ab3-4f50-b09b-bf48aa4d0ca0` | anthropic/claude-haiku-4.5 | rejected, `upstream_unavailable` |
| 2026-12-20 12:03:42 | `32a652f8-82cc-4cee-af23-b1c2bb606134` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 12:03:44 | `6966e60e-c117-445b-bff5-1542fe69b8c4` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 12:03:45 | `17ad5788-ed54-4450-8bcd-34257f9a59ee` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |
| 2026-12-20 12:05:40 | `fbc2c968-0d93-4059-9251-a88f73a10718` | anthropic/claude-haiku-4.5 | rejected, `upstream_unavailable` |
| 2026-12-20 12:05:41 | `7c73ca28-42dc-4388-b65a-db07c57b6d67` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 12:05:42 | `b656e870-08d3-4721-8265-5fe3e1a7d922` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 12:05:44 | `53e6fab3-4020-40a1-872b-a7f937ab087f` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |
| 2026-12-20 12:07:40 | `e895836d-c08c-4158-a9e8-866f1cc55b1c` | anthropic/claude-haiku-4.5 | rejected, `upstream_unavailable` |
| 2026-12-20 12:07:41 | `4926c503-79b4-4509-a617-a9a21b2a543b` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 12:07:42 | `ec0ca1b8-9f07-4026-a0a5-04201ae76ef4` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 12:07:43 | `225c0738-535c-4099-808c-e71053b77ab5` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |
| 2026-12-20 12:09:40 | `730c0efe-e4a7-43fc-979d-875390c42cff` | anthropic/claude-haiku-4.5 | rejected, `upstream_unavailable` |
| 2026-12-20 12:09:41 | `2f89705d-1c8b-41ce-82d4-ed0f94ddc8f3` | deepseek/deepseek-chat | rejected, `upstream_unavailable` |
| 2026-12-20 12:09:43 | `c08d361d-4499-42be-9e8a-4dd4eb7d7512` | mistralai/mistral-large-2512 | rejected, `upstream_unavailable` |
| 2026-12-20 12:09:44 | `e34a80ed-0808-46b2-9cab-dc3f8af808f6` | meta-llama/llama-3.3-70b-instruct | rejected, `upstream_unavailable` |

## What Pulse does while Overpay is down

| Situation | Behaviour | Checked by |
|---|---|---|
| A cancel phrase needs the AI check | The app tries four models, then tries again every 20 seconds. The vault stays armed. Nothing is released or deleted | `test/reliability.test.js`, and one run against the real outage with a simulated payment |
| The owner looks at the page | It says "Processing your cancel", the same for an exact and a duress phrase. The status line says "AI unavailable, vault stays armed" | `test/pages.test.js` |
| The recipient asks for a press statement | The page says "AI unavailable. No draft was made". No text is invented | `test/pages.test.js`, and a browser check during the outage |
| Check-ins, silence and opening the letter | Not affected, because they do not use the AI | `test/vault.test.js` |

The cost of this choice: a duress phrase cannot release the letter until the AI answers.

## Successful calls

Empty until a real call succeeds.

| Time (UTC) | Purpose | Order id | Model | Cost, USD | ms |
|---|---|---|---|---|---|
