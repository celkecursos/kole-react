// Takes kole-migrate and the name table to dist/migrate (runs at the end of `npm run build`).
// In the published package (package.json bin), in an app still on 0.7: `npx -p @celke/kole-react@1 kole-migrate`.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const DESTINO = join(RAIZ, 'dist/migrate');
mkdirSync(DESTINO, { recursive: true });
copyFileSync(join(RAIZ, 'scripts/migrar/kole-migrate.mjs'), join(DESTINO, 'kole-migrate.mjs'));
copyFileSync(join(RAIZ, 'migracao/1.0/migracao-1.0.json'), join(DESTINO, 'migracao-1.0.json'));
console.log('kole-migrate: dist/migrate');
