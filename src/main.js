import { mkdirSync, readFileSync } from 'node:fs';
import { aiStatus, probeAi } from './ai.js';
import { addPublicSizes, processPass } from './engine.js';
import { createApp } from './server.js';
import { openStore } from './store.js';
import { assertTestnet, blockTime, listPayments, nextAddress, openWallet, publicSize } from './wallet.js';

assertTestnet();
mkdirSync('data', { recursive: true });
const store = openStore('data/vaults.json');
const opened = await openWallet();
let chain = { ok: false, tipTime: 0, height: null };

const port = Number(process.env.PORT ?? 3000);
const deps = { store, issueAddress: () => nextAddress(opened), chain: () => chain };
createApp(deps).listen(port, '127.0.0.1', () => console.log(`Pulse (testnet) on http://localhost:${port}`));
// Optional, off by default: lets a phone on the same Wi-Fi open the pages.
// HTTPS is required because browsers disable WebCrypto on plain http outside localhost.
if (process.env.PHONE === '1') {
  const tls = { key: readFileSync('data/phone-key.pem'), cert: readFileSync('data/phone-cert.pem') };
  createApp({ ...deps, tls }).listen(3443, '0.0.0.0', () => console.log('Phone access on port 3443 (this network only)'));
}

const probe = () => probeAi().catch(() => {});
probe();
setInterval(probe, 2 * 60_000);

for (;;) {
  try {
    const status = await opened.wallet.sync();
    const height = status.target?.height;
    if (!status.targetReached) throw new Error('not synced');
    if (height !== chain.height) chain = { ok: true, height, tipTime: await blockTime(opened.light, height) };
    chain = { ...chain, ok: true };
    const payments = (await listPayments(opened)).map((p) => ({ ...p, value: Number(p.value), paidAt: p.blockTime * 1000 }));
    await processPass(store, { payments, sync: chain, aiUp: aiStatus.state === 'available' });
    await addPublicSizes(store, (txid) => publicSize(opened.light, txid));
  } catch (error) {
    chain = { ...chain, ok: false };
    console.error('sync paused, vaults stay closed:', error.code ?? error.name);
  }
  await new Promise((r) => setTimeout(r, 3000));
}
