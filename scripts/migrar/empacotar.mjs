// Leva o kole-migrate e a tabela de nomes para dist/migrate (roda no fim do `npm run build`).
// No pacote publicado: `npx kole-migrate` (bin do package.json).
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const DESTINO = join(RAIZ, 'dist/migrate');
mkdirSync(DESTINO, { recursive: true });
copyFileSync(join(RAIZ, 'scripts/migrar/kole-migrate.mjs'), join(DESTINO, 'kole-migrate.mjs'));
copyFileSync(join(RAIZ, 'migracao/1.0/migracao-1.0.json'), join(DESTINO, 'migracao-1.0.json'));
console.log('kole-migrate: dist/migrate');
