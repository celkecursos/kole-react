import type { ReactNode } from 'react';
import { PageHeader, type IconProp } from '../../src';
import type { TextKey, DemoTexts } from '../i18n/types';
import { useT } from '../i18n/useT';
import { Code } from './Code';
import { TableProps } from './PropsTable';

/** `import { … } from '@celke/kole-react'`, wrapping into lines past 80 columns. */
function importLine(names: string[]) {
  const packageValue = "from '@celke/kole-react';";
  const short = `import { ${names.join(', ')} } ${packageValue}`;
  return short.length <= 80 ? short : `import {\n${names.map((n) => `  ${n},`).join('\n')}\n} ${packageValue}`;
}

/** Documentation page section (title with an anchor). */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="doc-section" id={id}>
      <h2 className="doc-section-title">{title}</h2>
      {children}
    </section>
  );
}

/** Documentation page in the dictionary: `docs.<pagina>` (demo/i18n/pt-BR/docs). `comum` holds the texts of PaginaDoc/TabelaProps/Exemplo. */
export type DocPageKey = Exclude<keyof DemoTexts['docs'], 'common'>;

/**
 * Page title and summary in the active language: `docs.<pagina>.titulo` and
 * `docs.<pagina>.textos.resumo` (the summary, for now, only in pt-BR). A
 * `resumo` passed in the prop wins over the dictionary's (e.g. with a count).
 */
function useDocHeader(page: DocPageKey, summary?: ReactNode) {
  const { t } = useT();
  return {
    t,
    title: t(`docs.${page}.title`),
    // not every page has a plain-text summary (the index uses a plural): the key is checked here, not in the type
    summary: summary ?? t(`docs.${page}.texts.summary` as TextKey),
  };
}

/** Guide page (Installation, Theme): header + text. */
export function GuidePage({ page, icon, summary, children }: { page: DocPageKey; icon: IconProp; summary?: ReactNode; children: ReactNode }) {
  const header = useDocHeader(page, summary);
  return (
    <article className="doc">
      <PageHeader title={header.title} icon={icon} category={header.t('menu.sections.documentation')} breadcrumb>
        {header.summary}
      </PageHeader>
      {children}
    </article>
  );
}

interface ComponentPageProps {
  /** Page key in the dictionary (`docs.<pagina>`): gives the title and the summary. */
  page: DocPageKey;
  icon: IconProp;
  /** Name exported by the package (also the key in props.generated.json). */
  component: string;
  /** Other components on the page that also get a props table (e.g. `Tab` in Tabs). */
  others?: string[];
  /** Extra tables of types used by the component (e.g. `Column`, `ToastOptions`). */
  types?: string[];
  /** No table for the component itself (when the API is a hook: only `tipos`). */
  withoutOwnProps?: boolean;
  /** Other names the example's import shows (types, hooks). */
  importValue?: string[];
  /** Only when the dictionary summary doesn't fit (e.g. it has a count or markup). */
  summary?: ReactNode;
  /** Defaults that don't come out of the destructuring (see TabelaProps). */
  defaults?: Record<string, string>;
  /** Examples and usage sections. */
  children: ReactNode;
  /** Closing notes: accessibility, when to use. */
  notes?: ReactNode;
}

/** Component page: summary, import, examples, props and notes. */
export function ComponentPage({
  page,
  icon,
  component,
  others = [],
  types = [],
  withoutOwnProps = false,
  importValue = [],
  summary,
  defaults,
  children,
  notes,
}: ComponentPageProps) {
  const { t } = useT();
  const header = useDocHeader(page, summary);
  const tables = [...(withoutOwnProps ? [] : [component]), ...others, ...types];
  return (
    <article className="doc">
      <PageHeader title={header.title} icon={icon} category={header.t('menu.docs.components')} breadcrumb>
        {header.summary}
      </PageHeader>
      <Section id="import" title={t('docs.common.sections.import')}>
        <Code code={importLine([component, ...others, ...importValue])} />
      </Section>
      <Section id="examples" title={t('docs.common.sections.examples')}>
        {children}
      </Section>
      <Section id="props" title={t('docs.common.sections.props')}>
        {tables.length > 1 ? (
          tables.map((c) => (
            <div key={c} className="doc-props-block">
              <h3 className="doc-example-title">{c}</h3>
              <TableProps component={c} defaults={c === component ? defaults : undefined} />
            </div>
          ))
        ) : (
          <TableProps component={tables[0]} defaults={defaults} />
        )}
      </Section>
      {notes && (
        <Section id="notes" title={t('docs.common.sections.bestPractices')}>
          {notes}
        </Section>
      )}
    </article>
  );
}
