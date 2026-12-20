// The only door to Overpay. Retries across models, never throws, never invents output.
// On failure the caller gets { ok: false } and must keep the vault armed.
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { infer } from './overpay.js';

// Models that answer without a hidden reasoning phase, so tiny token limits work.
export const MODELS = ['anthropic/claude-haiku-4.5', 'deepseek/deepseek-chat', 'mistralai/mistral-large-2512', 'meta-llama/llama-3.3-70b-instruct'];
const PROOF = new URL('../docs/OVERPAY_PROOF.md', import.meta.url);

export const aiStatus = { state: 'unknown', lastOkAt: null, lastError: null };

// Order ids, model and cost only: never prompts, phrases or answers.
export function recordProof({ purpose, orderId, model, costUsd, ms }, file = PROOF) {
  if (!existsSync(file)) {
    writeFileSync(file, `# Overpay proof

Written by src/ai.js after each successful real call. Order ids can be checked in the Overpay account. No prompts or answers are stored.

| Time (UTC) | Purpose | Order id | Model | Cost, USD | ms |
|---|---|---|---|---|---|
`);
  }
  appendFileSync(file, `| ${new Date().toISOString()} | ${purpose} | ${orderId} | ${model} | ${costUsd} | ${ms} |\n`);
}

export async function aiCall({
  purpose, messages, maxTokens, parse = (t) => t, models = MODELS,
  inferImpl = infer, onSuccess = recordProof, pauseMs = 500,
}) {
  let reason = 'unavailable';
  for (const [i, model] of models.entries()) {
    if (i) await new Promise((r) => setTimeout(r, pauseMs));
    try {
      const a = await inferImpl({ messages, model, maxTokens, authorizationCents: 10 });
      onSuccess({ purpose, ...a });
      const value = parse(a.text);
      Object.assign(aiStatus, { state: 'available', lastOkAt: Date.now(), lastError: null });
      return { ok: true, value, costUsd: a.costUsd, model: a.model, orderId: a.orderId };
    } catch (error) {
      reason = error.message;
    }
  }
  Object.assign(aiStatus, { state: 'unavailable', lastError: reason });
  return { ok: false, reason };
}
