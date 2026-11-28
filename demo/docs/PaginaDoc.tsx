import type { ReactNode } from 'react';
import { PageHeader, type IconProp } from '../../src';
import type { ChaveTexto, TextosDemo } from '../i18n/tipos';
import { useT } from '../i18n/useT';
import { Codigo } from './Codigo';
import { TabelaProps } from './TabelaProps';

/** `import { … } from '@celke/kole-react'`, wrapping into lines past 80 columns. */
function linhaImport(nomes: string[]) {
  const pacote = "from '@celke/kole-react';";
  const curta = `import { ${nomes.join(', ')} } ${pacote}`;
  return curta.length <= 80 ? curta : `import {\n${nomes.map((n) => `  ${n},`).join('\n')}\n} ${pacote}`;
}

/** Documentation page section (title with an anchor). */
export function Secao({ id, titulo, children }: { id: string; titulo: string; children: ReactNode }) {
  return (
    <section className="doc-secao" id={id}>
      <h2 className="doc-secao-titulo">{titulo}</h2>
      {children}
    </section>
  );
}

/** Documentation page in the dictionary: `docs.<pagina>` (demo/i18n/pt-BR/docs). `comum` holds the texts of PaginaDoc/TabelaProps/Exemplo. */
export type PaginaDocChave = Exclude<keyof TextosDemo['docs'], 'comum'>;

/**
 * Page title and summary in the active language: `docs.<pagina>.titulo` and
 * `docs.<pagina>.textos.resumo` (the summary, for now, only in pt-BR). A
 * `resumo` passed in the prop wins over the dictionary's (e.g. with a count).
 */
function useCabecalhoDoc(pagina: PaginaDocChave, resumo?: ReactNode) {
  const { t } = useT();
  return {
    t,
    titulo: t(`docs.${pagina}.titulo`),
    // not every page has a plain-text summary (the index uses a plural): the key is checked here, not in the type
    resumo: resumo ?? t(`docs.${pagina}.textos.resumo` as ChaveTexto),
  };
}

/** Guide page (Installation, Theme): header + text. */
export function PaginaGuia({ pagina, icone, resumo, children }: { pagina: PaginaDocChave; icone: IconProp; resumo?: ReactNode; children: ReactNode }) {
  const cab = useCabecalhoDoc(pagina, resumo);
  return (
    <article className="doc">
      <PageHeader title={cab.titulo} icon={icone} category={cab.t('menu.secoes.documentacao')} breadcrumb>
        {cab.resumo}
      </PageHeader>
      {children}
    </article>
  );
}

interface PaginaComponenteProps {
  /** Page key in the dictionary (`docs.<pagina>`): gives the title and the summary. */
  pagina: PaginaDocChave;
  icone: IconProp;
  /** Name exported by the package (also the key in props.gerado.json). */
  componente: string;
  /** Other components on the page that also get a props table (e.g. `Tab` in Tabs). */
  outros?: string[];
  /** Extra tables of types used by the component (e.g. `Column`, `ToastOptions`). */
  tipos?: string[];
  /** No table for the component itself (when the API is a hook: only `tipos`). */
  semPropsProprias?: boolean;
  /** Other names the example's import shows (types, hooks). */
  importar?: string[];
  /** Only when the dictionary summary doesn't fit (e.g. it has a count or markup). */
  resumo?: ReactNode;
  /** Defaults that don't come out of the destructuring (see TabelaProps). */
  padroes?: Record<string, string>;
  /** Examples and usage sections. */
  children: ReactNode;
  /** Closing notes: accessibility, when to use. */
  notas?: ReactNode;
}

/** Component page: summary, import, examples, props and notes. */
export function PaginaComponente({
  pagina,
  icone,
  componente,
  outros = [],
  tipos = [],
  semPropsProprias = false,
  importar = [],
  resumo,
  padroes,
  children,
  notas,
}: PaginaComponenteProps) {
  const { t } = useT();
  const cab = useCabecalhoDoc(pagina, resumo);
  const tabelas = [...(semPropsProprias ? [] : [componente]), ...outros, ...tipos];
  return (
    <article className="doc">
      <PageHeader title={cab.titulo} icon={icone} category={cab.t('menu.docs.componentes')} breadcrumb>
        {cab.resumo}
      </PageHeader>
      <Secao id="importar" titulo={t('docs.comum.secoes.importar')}>
        <Codigo codigo={linhaImport([componente, ...outros, ...importar])} />
      </Secao>
      <Secao id="exemplos" titulo={t('docs.comum.secoes.exemplos')}>
        {children}
      </Secao>
      <Secao id="props" titulo={t('docs.comum.secoes.props')}>
        {tabelas.length > 1 ? (
          tabelas.map((c) => (
            <div key={c} className="doc-props-bloco">
              <h3 className="doc-exemplo-titulo">{c}</h3>
              <TabelaProps componente={c} padroes={c === componente ? padroes : undefined} />
            </div>
          ))
        ) : (
          <TabelaProps componente={tabelas[0]} padroes={padroes} />
        )}
      </Secao>
      {notas && (
        <Secao id="notas" titulo={t('docs.comum.secoes.notas')}>
          {notas}
        </Secao>
      )}
    </article>
  );
}
