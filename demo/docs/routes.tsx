import './docs.css';
import type { ComponentType, ReactNode } from 'react';
import { LoadingDoc } from './pages/Loading';
import { DocChangelog } from './pages/Changelog';
import { IndexDoc } from './pages/Index';
import { InstallationDoc } from './pages/Installation';
import { DocTailwind } from './pages/Tailwind';
import { ThemeDoc } from './pages/Theme';
import { CATEGORIES, componentRoute } from './nav';

/** General pages. */
const GUIDES: Record<string, ComponentType> = {
  '/docs': InstallationDoc,
  '/docs/installation': InstallationDoc,
  '/docs/theme': ThemeDoc,
  '/docs/tailwind': DocTailwind,
  '/docs/loading': LoadingDoc,
  '/docs/changelog': DocChangelog,
  '/docs/components': IndexDoc,
};

// Component page = pages/components/<slug>.tsx (export default); the slug comes from the catalog in nav.ts.
const MODULES = import.meta.glob<{ default: ComponentType }>('./pages/components/*.tsx', { eager: true });
const COMPONENTS: Record<string, ComponentType> = {};
for (const { items } of CATEGORIES) {
  for (const { slug } of items) {
    const module = MODULES[`./pages/components/${slug}.tsx`];
    if (!module) throw new Error(`Documentação: falta pages/components/${slug}.tsx`);
    COMPONENTS[componentRoute(slug)] = module.default;
  }
}

/** Documentation page for the route, or `null` if it doesn't exist. */
export function docsPage(route: string): ReactNode {
  const Page = GUIDES[route] ?? COMPONENTS[route];
  return Page ? <Page /> : null;
}
