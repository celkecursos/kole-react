import './docs.css';
import type { ComponentType, ReactNode } from 'react';
import { DocCarregamento } from './paginas/Carregamento';
import { DocChangelog } from './paginas/Changelog';
import { DocIndice } from './paginas/Indice';
import { DocInstalacao } from './paginas/Instalacao';
import { DocTailwind } from './paginas/Tailwind';
import { DocTema } from './paginas/Tema';
import { CATEGORIAS, rotaComponente } from './nav';

/** General pages. */
const GUIAS: Record<string, ComponentType> = {
  '/docs': DocInstalacao,
  '/docs/instalacao': DocInstalacao,
  '/docs/tema': DocTema,
  '/docs/tailwind': DocTailwind,
  '/docs/carregamento': DocCarregamento,
  '/docs/changelog': DocChangelog,
  '/docs/componentes': DocIndice,
};

// Component page = paginas/componentes/<slug>.tsx (export default); the slug comes from the catalog in nav.ts.
const MODULOS = import.meta.glob<{ default: ComponentType }>('./paginas/componentes/*.tsx', { eager: true });
const COMPONENTES: Record<string, ComponentType> = {};
for (const { items: itens } of CATEGORIAS) {
  for (const { slug } of itens) {
    const modulo = MODULOS[`./paginas/componentes/${slug}.tsx`];
    if (!modulo) throw new Error(`Documentação: falta paginas/componentes/${slug}.tsx`);
    COMPONENTES[rotaComponente(slug)] = modulo.default;
  }
}

/** Documentation page for the route, or `null` if it doesn't exist. */
export function paginaDocs(rota: string): ReactNode {
  const Pagina = GUIAS[rota] ?? COMPONENTES[rota];
  return Pagina ? <Pagina /> : null;
}
