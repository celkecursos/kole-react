// Leva o kole-migrate e a tabela de nomes para dist/migrate (roda no fim do `npm run build`).
// No pacote publicado (bin do package.json), no app ainda na 0.7: `npx -p @celke/kole-react@1 kole-migrate`.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const DESTINO = join(RAIZ, 'dist/migrate');
mkdirSync(DESTINO, { recursive: true });
copyFileSync(join(RAIZ, 'scripts/migrar/kole-migrate.mjs'), join(DESTINO, 'kole-migrate.mjs'));
copyFileSync(join(RAIZ, 'migracao/1.0/migracao-1.0.json'), join(DESTINO, 'migracao-1.0.json'));
console.log('kole-migrate: dist/migrate');
