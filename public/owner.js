import { buildMemo, ownerAuth } from '/crypto.js';
import { qrSvg } from '/qrcode.js';
import { $, clock, copyButton, drawEcg, fragment, paymentUri, post, show, span, systemLine, taz, text, vaultId } from '/ui.js';

const ownerSecret = fragment();
const id = vaultId();
let view = null;
let shownCounter = null;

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
  armed: () => [view.beats.length ? 'Your heartbeat is steady.' : 'Send your first check-in.', `Check in before ${clock(view.deadline)}, in ${span(view.deadline - Date.now())}.`],
  grace: () => ['Check in now.', `The deadline passed at ${clock(view.deadline)}. The letter opens ${span(view.graceMs)} after it.`],
  processing: () => ['Processing your cancel.', 'This can take a few minutes. You can close this page.'],
  cancelled: () => ['This vault is cancelled.', 'There is nothing more to do.'],
  released: () => ['The signal stopped. The letter is open.', 'Your recipient can now read it with their card.'],
};

async function render() {
  const [headline, detail] = WORDS[view.state]();
  text('headline', headline); text('detail', detail);
  $('headline').className = ['grace', 'released'].includes(view.state) ? 'alarm' : '';
  const active = view.state === 'armed' || view.state === 'grace';
  show('live', active); show('notice', active && view.notice === 'phrase_not_recognised');
  show('ecg', active || view.state === 'released'); show('money', active || view.state === 'released');
  show('shortfall', active && view.shortfallZat > 0);
  if (!active && view.state !== 'released') {
    for (const el of ['ecg', 'ok-qr', 'cancel-qr']) $(el).textContent = '';
    for (const el of ['ok-memo', 'cancel-memo', 'phrase']) $(el).value = '';
    for (const el of ['ok-wallet', 'cancel-wallet']) $(el).removeAttribute('href');
    return;
  }
  drawEcg($('ecg'), { start: view.createdAt, beats: view.beats, deadline: view.deadline, now: Date.now(), end: view.state === 'released' ? view.deadline : null });
  text('shortfall', `Your last payment was ${taz(view.shortfallZat)} short. It still counted as a sign of life.`);
  // Demo rate only: TAZ has no value.
  text('received', `${taz(view.receivedZat)} (about $${((view.receivedZat / 1e8) * 50).toFixed(4)} at a demo rate of $50; TAZ has no value)`);
  text('cost', `$${view.aiCostUsd.toFixed(6)}`);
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
