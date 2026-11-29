// Takes kole-migrate and the name table to dist/migrate (runs at the end of `npm run build`).
// In the published package (package.json bin), in an app still on 0.7: `npx -p @celke/kole-react@1 kole-migrate`.
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const TARGET = join(ROOT, 'dist/migrate');
mkdirSync(TARGET, { recursive: true });
copyFileSync(join(ROOT, 'scripts/migrate/kole-migrate.mjs'), join(TARGET, 'kole-migrate.mjs'));
copyFileSync(join(ROOT, 'migracao/1.0/migracao-1.0.json'), join(TARGET, 'migracao-1.0.json'));
console.log('kole-migrate: dist/migrate');
