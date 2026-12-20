import { buildMemo, ownerAuth } from '/crypto.js';
import { qrSvg } from '/qrcode.js';
import { $, countdown, drawLine, copyButton, drawEcg, fragment, paymentUri, post, show, systemLine, taz, text, vaultId, when } from '/ui.js';

const ownerSecret = fragment();
const id = vaultId();
let view = null;
let shownCounter = null;
let shownBeats = null;

const memoFor = (action, phrase) => buildMemo({ ownerSecret, vaultId: id, action, counter: view.nextCounter, phrase });
// The same ZIP 321 request as a QR code (desktop) and as a link that opens the wallet (phone).
function showPayment(kind, memo) {
  const uri = paymentUri({ address: view.address, zat: view.priceZat, memo });
  $(`${kind}-memo`).value = memo;
  $(`${kind}-qr`).innerHTML = qrSvg(uri);
  $(`${kind}-wallet`).href = uri;
}

// Same words for every cancel: nobody watching may learn which kind it was.
const WORDS = {
  armed: () => [view.beats.length ? 'Alive.' : 'Send your first check-in.', `Check in before ${when(view.deadline)}.`],
  grace: () => ['Check in now.', `The deadline passed at ${when(view.deadline)}. A check-in still stops the letter from opening.`],
  processing: () => ['Processing your cancel.', 'This can take a few minutes. You can close this page.'],
  cancelled: () => ['This vault is cancelled.', 'There is nothing more to do.'],
  released: () => ['The signal stopped. The letter is open.', 'Your recipient can now read it with their card.'],
};

// Ticks every second between the server answers. Hidden in every other state, so all cancels look the same.
function tickCount() {
  const on = view?.state === 'armed' || view?.state === 'grace';
  show('count', on);
  if (!on) return;
  const grace = view.state === 'grace';
  text('left', countdown(view.deadline + (grace ? view.graceMs : 0) - Date.now()));
  text('left-label', grace ? 'until the letter opens, at the earliest' : 'left to check in');
  $('left').className = grace ? 'alarm' : '';
}
setInterval(tickCount, 1000);

// Left: only fields checked against a public testnet explorer. Right: what the owner knows.
async function renderPanel(active) {
  const beat = view.beats.at(-1);
  show('panel', Boolean(beat));
  if (!beat) return;
  text('w-txid', beat.txid); text('w-block', String(beat.height ?? 'unknown'));
  text('w-time', new Date(beat.at).toLocaleString('en-GB')); text('w-size', beat.size ? `${beat.size} bytes` : 'Loading');
  $('w-link').href = `https://blockexplorer.one/zcash/testnet/tx/${beat.txid}`;
  text('y-meaning', `Check-in number ${beat.counter}: I am alive`); text('y-amount', taz(beat.value));
  text('y-memo', await buildMemo({ ownerSecret, vaultId: id, action: 'OK', counter: beat.counter }));
  text('y-deadline', active ? when(view.deadline) : 'Passed');
}

async function render() {
  const [headline, detail] = WORDS[view.state]();
  text('headline', headline); text('detail', detail);
  $('headline').className = { armed: view.beats.length ? 'alive' : '', grace: 'alarm', released: 'alarm' }[view.state] ?? '';
  tickCount();
  // A check-in that arrives while the page is open lights up the countdown once.
  if (shownBeats !== null && view.beats.length > shownBeats) {
    $('count').classList.remove('fresh');
    void $('count').offsetWidth; // restarts the animation
    $('count').classList.add('fresh');
  }
  shownBeats = view.beats.length;
  const active = view.state === 'armed' || view.state === 'grace';
  show('live', active); show('notice', active && view.notice === 'phrase_not_recognised');
  show('money', active || view.state === 'released');
  show('shortfall', active && view.shortfallZat > 0);
  if (!active && view.state !== 'released') {
    drawLine($('ecg'), false, 'No heartbeat is recorded any more.'); // the same for every cancel
    for (const el of ['ok-qr', 'cancel-qr', 'y-memo', 'w-txid']) $(el).textContent = '';
    show('panel', false);
    $('cancel-box').open = false;
    for (const el of ['ok-memo', 'cancel-memo', 'phrase']) $(el).value = '';
    for (const el of ['ok-wallet', 'cancel-wallet']) $(el).removeAttribute('href');
    return;
  }
  drawEcg($('ecg'), { start: view.createdAt, beats: view.beats, deadline: view.deadline, now: Date.now(), end: view.state === 'released' ? view.deadline : null });
  text('shortfall', `Your last payment was ${taz(view.shortfallZat)} short. It still counted as a sign of life.`);
  // Demo rate only: TAZ has no value.
  text('received', taz(view.receivedZat));
  text('received-usd', `Received from check-ins. About $${((view.receivedZat / 1e8) * 50).toFixed(2)} at a demo rate of $50. Testnet TAZ has no value.`);
  text('cost', `$${view.aiCostUsd.toFixed(view.aiCostUsd ? 6 : 2)}`);
  await renderPanel(active);
  if (active && shownCounter !== view.nextCounter) {
    shownCounter = view.nextCounter;
    const memo = await memoFor('OK');
    showPayment('ok', memo);
    text('price', taz(view.priceZat));
    show('cancel-out', false);
  }
}

$('cancel').onsubmit = async (event) => {
  event.preventDefault();
  const memo = await memoFor('CANCEL', $('phrase').value.trim());
  showPayment('cancel', memo);
  show('cancel-out', true);
};
copyButton($('copy-memo'), () => $('ok-memo').value);
copyButton($('copy-cancel'), () => $('cancel-memo').value);
copyButton($('copy-address'), () => view.address);

async function poll() {
  systemLine($('system'));
  try {
    const { status, body } = await post(`/api/vaults/${id}/owner`, { auth: await ownerAuth(ownerSecret) });
    if (status === 200) { view = body; await render(); }
    else { text('headline', 'This owner link does not work.'); text('detail', 'Open the full link you saved, including the part after #.'); }
  } catch { text('detail', 'Cannot reach the server. Your last view may be out of date.'); }
}
poll();
setInterval(poll, 3000);
