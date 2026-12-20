// Vault records in one JSON file. Every save is atomic: write a temporary file, then rename.
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

export function openStore(file) {
  const vaults = new Map(file && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).map((v) => [v.id, v]) : []);
  return {
    get: (id) => vaults.get(id),
    all: () => [...vaults.values()],
    put(vault) {
      vaults.set(vault.id, vault);
      if (!file) return;
      writeFileSync(`${file}.tmp`, JSON.stringify([...vaults.values()]), { mode: 0o600 });
      renameSync(`${file}.tmp`, file);
    },
  };
}
