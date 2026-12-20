import { openLetter, recipientAuth } from '/crypto.js';
import { $, fragment, post, show, systemLine, text, vaultId } from '/ui.js';

const halfA = fragment(); // stays in this browser
const id = vaultId();
let letter = null;
let timer;

async function check() {
  systemLine($('system'));
  if (letter !== null) return;
  try {
    const { status, body } = await post(`/api/vaults/${id}/open`, { auth: await recipientAuth(halfA) });
    if (status === 409) { text('headline', 'This letter is sealed.'); text('detail', 'It opens only after its owner goes silent. You can leave this page open or come back later.'); }
    else if (status === 200) {
      letter = await openLetter({ ...body, halfA });
      clearInterval(timer);
      text('headline', 'The letter is open.');
      text('detail', 'Its owner stopped checking in or asked for help. It was decrypted in this browser.');
      text('letter', letter);
      show('opened', true);
    } else { text('headline', 'There is no letter for this card.'); text('detail', 'It may have been cancelled, or the link is incomplete. Scan the code on the card again.'); }
  } catch { if (letter === null) text('detail', 'Cannot check the letter right now. Trying again.'); }
}

$('press').onsubmit = async (event) => {
  event.preventDefault();
  $('draft').disabled = true;
  text('draft', 'Drafting');
  show('press-error', false);
  $('drafts').textContent = '';
  const failed = [];
  try {
    const { status, body } = await post(`/api/vaults/${id}/press`, { auth: await recipientAuth(halfA), consent: $('consent').checked, letter });
    if (status !== 200) throw new Error(body.error);
    for (const [code, name] of [['en', 'English'], ['ru', 'Russian'], ['kk', 'Kazakh']]) {
      if (!body.statements[code]) { failed.push(name); continue; }
      const box = document.createElement('section');
      box.className = 'draft';
      const h = document.createElement('h2');
      h.textContent = name;
      const label = document.createElement('p');
      label.className = 'muted';
      label.textContent = 'AI draft, check before publishing';
      const p = document.createElement('p');
      p.lang = code;
      p.textContent = body.statements[code];
      box.append(h, label, p);
      $('drafts').append(box);
    }
    if (failed.length) throw new Error(`AI unavailable. No draft was made in ${failed.join(', ')}. Try again in a few minutes`);
  } catch (error) { text('press-error', `${error.message}. The letter itself is not affected.`); show('press-error', true); }
  text('draft', 'Draft in English, Russian and Kazakh');
  $('draft').disabled = false;
};
check();
timer = setInterval(check, 4000);
