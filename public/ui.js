export const $ = (id) => document.getElementById(id);
export const show = (id, on) => { $(id).hidden = !on; };
export const text = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
export async function post(path, body) {
  const res = await fetch(path, { method: 'POST', body: JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}
export const vaultId = () => location.pathname.split('/').pop();
export const fragment = () => location.hash.slice(1);
export const taz = (zat) => `${zat / 1e8} TAZ`;
export const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
export function span(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 90) return `${s} s`;
  if (s < 5400) return `${Math.round(s / 60)} min`;
  return `${(s / 3600).toFixed(1)} h`;
}
// ZIP 321 payment request: the memo is base64url without padding.
export function paymentUri({ address, zat, memo }) {
  let bin = '';
  for (const b of new TextEncoder().encode(memo)) bin += String.fromCharCode(b);
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `zcash:${address}?amount=${zat / 1e8}&memo=${b64}`;
}
export function copyButton(button, getValue) {
  const label = button.textContent;
  button.onclick = async () => {
    await navigator.clipboard.writeText(getValue());
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = label; }, 1500);
  };
}

// One beat per real check-in. beats: [{ at }]; end: flatline time after a release, or null.
// The line is redrawn with motion only when something happened: first view, new beat, flatline.
export function drawEcg(host, { start, beats: all, deadline, now, end }) {
  const event = `${all.length}/${end != null}`;
  const moved = host.dataset.event !== event;
  host.dataset.event = event;
  const H = 220;
  const shown = matchMedia('(min-width: 760px)').matches ? 220 : 160;
  const W = (Math.max(320, host.clientWidth) * H) / shown;
  const mid = 130;
  // Narrow screens show only the latest beats that fit without touching.
  const beats = all.slice(-Math.max(2, Math.floor(W / 110)));
  if (beats.length < all.length) start = beats[0].at - (now - beats[0].at) * 0.08;
  const last = Math.max(now, deadline ?? now);
  const x = (t) => 24 + ((t - start) / Math.max(1, last - start)) * (W - 130);
  const stop = x(end ?? now);
  let d = `M0 ${mid}`;
  let free = 0;
  for (const b of beats) {
    const c = Math.max(free + 26, Math.min(x(b.at), stop - 2));
    free = c + 26;
    d += ` L${c - 24} ${mid} q6 -14 12 0 l5 0 l4 10 l6 -92 l7 112 l5 -30 l6 0 q8 -20 16 0`;
  }
  const tail = Math.max(free + 10, stop);
  d += ` L${tail} ${mid}`;
  const ended = end != null;
  const mark = deadline && !ended ? `<line class="mark" x1="${x(deadline)}" x2="${x(deadline)}" y1="30" y2="200"/><text x="${Math.min(x(deadline) + 8, W - 92)}" y="46">deadline</text>` : '';
  const tip = ended
    ? `<path class="trace flat" pathLength="1" d="M${tail} ${mid} L${W} ${mid}"/><text class="gone" x="${Math.min(tail + 20, W - 130)}" y="${mid - 16}">no signal</text>`
    : `<circle class="pen" cx="${tail}" cy="${mid}" r="6"/>`;
  const label = `${all.length} check-ins recorded. ${ended ? 'The signal stopped and the letter opened.' : 'The signal is live.'}`;
  host.innerHTML = `<svg class="${moved ? 'moved' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path class="trace" pathLength="1" d="${d}"/>${mark}${tip}</svg>`;
}

export async function systemLine(el) {
  try {
    const s = await (await fetch('/api/status')).json();
    const chain = s.chain.ok ? `Testnet block ${s.chain.height}` : 'Chain sync paused, every letter stays closed';
    const ai = { available: 'AI available', unavailable: 'AI unavailable, vault stays armed', unknown: 'Checking AI' }[s.ai];
    el.textContent = `${chain}. ${ai}.`;
  } catch { el.textContent = 'Server unreachable. Letters stay closed while it is down.'; }
}
