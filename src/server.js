import { createServer } from 'node:http';
import { ownerAuth } from '../public/crypto.js';
import { aiStatus } from './ai.js';
import { newVault, ownerView, safeEqual } from './engine.js';

async function readJson(req, limit = 200_000) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error('Too large'), { status: 413 });
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks)) ?? {}; } catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

// deps: { store, issueAddress, now, chain } ; chain() returns { ok, tipTime, height }
export function createApp({ store, issueAddress, now = Date.now, chain = () => ({ ok: false }), minIntervalMs }) {
  async function route(req) {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && pathname === '/api/status') {
      return [200, { network: 'testnet', chain: chain(), ai: aiStatus.state }];
    }
    if (req.method === 'POST' && pathname === '/api/vaults') {
      const input = await readJson(req);
      const vault = newVault(input, { address: 'pending', now: now(), minIntervalMs });
      vault.address = await issueAddress();
      store.put(vault);
      return [201, { vaultId: vault.id, address: vault.address }];
    }
    const m = /^\/api\/vaults\/([0-9a-f]{16})\/(owner|open)$/.exec(pathname);
    if (m && req.method === 'POST') {
      const vault = store.get(m[1]);
      const { auth } = await readJson(req);
      if (m[2] === 'owner') {
        if (!vault || !safeEqual(auth, await ownerAuth(vault.ownerSecret))) return [403, { error: 'Not allowed' }];
        return [200, ownerView(vault, now())];
      }
      // A cancelled vault has no recipientAuth any more, so it answers like an unknown one.
      if (!vault?.recipientAuth || !safeEqual(auth, vault.recipientAuth)) return [403, { error: 'Not allowed' }];
      if (vault.state !== 'released') return [409, { error: 'Sealed', state: 'sealed' }];
      return [200, { state: 'released', ciphertext: vault.ciphertext, halfB: vault.halfB }];
    }
    return [404, { error: 'Not found' }];
  }
  return createServer(async (req, res) => {
    let status, body;
    try { [status, body] = await route(req); } catch (error) {
      status = error.status ?? 500;
      body = { error: error.status ? error.message : 'Server error' };
      if (!error.status) console.error('request failed:', error.code ?? error.name); // no bodies in logs
    }
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  });
}
