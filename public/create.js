import { randomHex, recipientAuth, sealLetter } from '/crypto.js';
import { qrSvg } from '/qrcode.js';
import { $, copyButton, drawEcg, post, show, systemLine, text } from '/ui.js';

systemLine($('system'));
// Nothing recorded yet: an illustration of five beats and a flatline, labelled as an example.
drawEcg($('ecg'), { start: 0, now: 100, deadline: null, end: 72, beats: [10, 24, 38, 52, 66].map((at) => ({ at })) });
$('ecg').querySelector('svg').insertAdjacentHTML('beforeend', '<text x="24" y="34">Example</text>');

// The opening scene: an unreadable letter becomes readable when the example line goes flat.
const SAMPLE = 'If you are reading this, I have not checked in. Look in the blue folder.';
const NOISE = 'x7Qa9ZkR2mVt4LpW8sHc3NfY6dJb';
const scramble = (open) => [...SAMPLE].map((c, i) => (i < open || c === ' ' ? c : NOISE[(i * i * 5 + i * 3 + open) % NOISE.length])).join('');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) text('sample', SAMPLE);
else {
  text('sample', scramble(0));
  setTimeout(() => {
    let open = 0;
    const step = setInterval(() => { open += 2; text('sample', scramble(open)); if (open >= SAMPLE.length) clearInterval(step); }, 35);
  }, 2600);
}

$('form').onsubmit = async (event) => {
  event.preventDefault();
  $('submit').disabled = true;
  show('error', false);
  try {
    const ownerSecret = randomHex(32);
    const { ciphertext, halfA, halfB } = await sealLetter($('letter').value);
    const { status, body } = await post('/api/vaults', {
      ciphertext, halfB, recipientAuth: await recipientAuth(halfA), ownerSecret,
      intervalMs: $('interval').value * 60_000, missed: Number($('missed').value), graceMs: $('grace').value * 60_000,
      cancelPhrase: $('phrase').value, duressRule: $('rule').value,
    });
    if (status !== 201) throw new Error(body.error ?? 'The server did not answer');
    const card = `${location.origin}/r/${body.vaultId}#${halfA}`;
    const owner = `${location.origin}/o/${body.vaultId}#${ownerSecret}`;
    $('form').reset();
    show('form', false); show('intro', false); show('ecg', false); show('done', true);
    $('card-qr').innerHTML = qrSvg(card);
    $('owner-qr').innerHTML = qrSvg(owner);
    $('owner-link').href = owner;
    $('owner-link').target = '_blank';
    copyButton($('copy-card'), () => card);
    copyButton($('copy-owner'), () => owner);
    $('print').onclick = () => print();
    scrollTo(0, 0);
  } catch (error) {
    text('error', `The letter was not sealed. ${error.message}. Try again.`);
    show('error', true);
  }
  $('submit').disabled = false;
};
