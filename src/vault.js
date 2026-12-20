// Vault deadline logic. Pure functions with an injected clock; all times are in milliseconds.
// Rule: never release because of our own outage. Only silence that we actually observed counts.

export const MAX_TIP_AGE = 10 * 60_000; // an older chain tip means the chain or our sync is stalled
export const MAX_GAP = 5 * 60_000; // a longer jump between scanned block times is an outage (ours or the chain's)

export function createVault({ id, intervalMs, missed, graceMs, now }) {
  return {
    id, intervalMs, missed, graceMs, state: 'armed',
    deadline: now + intervalMs * missed, observedUntil: now, seen: [],
  };
}

export const paymentId = (p) => `${p.txid}:${p.pool}:${p.outputIndex}`;

// Counts a valid check-in once. The deadline runs from the block time, so a rescan after
// a restart gives the same result. It never moves backwards.
export function applyCheckIn(vault, payment) {
  const id = paymentId(payment);
  if (vault.seen.includes(id) || !['armed', 'grace'].includes(vault.state)) return vault;
  const deadline = Math.max(vault.deadline, payment.paidAt + vault.intervalMs * vault.missed);
  return { ...vault, seen: [...vault.seen, id], deadline, state: 'armed' };
}

// Call only after the payments found by the same sync were applied.
// sync: { ok, tipTime } where tipTime is the time of the last scanned block.
export function tick(vault, { now, sync }) {
  if (!['armed', 'grace'].includes(vault.state)) return vault;
  if (!sync.ok || now - sync.tipTime > MAX_TIP_AGE) return vault;
  // Measured in block time: it covers both a stopped server and a stalled chain.
  const gap = sync.tipTime - vault.observedUntil;
  const deadline = vault.deadline + (gap > MAX_GAP ? gap : 0);
  const next = { ...vault, deadline, observedUntil: Math.max(vault.observedUntil, sync.tipTime) };
  if (now < deadline) return { ...next, state: 'armed' };
  // The scanned chain itself must reach past the end of the grace period.
  if (Math.min(now, sync.tipTime) < deadline + vault.graceMs) return { ...next, state: 'grace' };
  return { ...next, state: 'released' };
}
