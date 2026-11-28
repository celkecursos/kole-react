import { Alert, Table } from '../../src';
import { C } from './Codigo';
import PROPS from './props.gerado.json';
import PROPS_PT from './props.pt-BR.json';
import PROPS_ES from './props.es.json';
import { useT } from '../i18n/useT';
import { rico } from '../i18n/rico';

type Prop = { nome: string; tipo: string; obrigatorio: boolean; padrao?: string; descricao: string; de?: string };
type Entrada = { interface: string; arquivo: string; externos: string[]; props: Prop[] };
const TODAS = PROPS as Record<string, Entrada>;

/**
 * Translated descriptions (checked by scripts/gerar-props.mjs): the key is the English JSDoc text,
 * so a changed JSDoc has no translation and shows in English until someone translates it again.
 */
const TRADUCOES: Record<string, Record<string, string>> = { 'pt-BR': PROPS_PT, es: PROPS_ES };

/** Description with `code` in backticks. */
function Texto({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(`[^`]+`)/).map((parte, i) => (parte.startsWith('`') ? <C key={i}>{parte.slice(1, -1)}</C> : parte))}
    </>
  );
}

/** Note about the accepted native attributes (`Omit<ButtonHTMLAttributes<…>, 'children'>` → `<button>`). */
function nativo(externo: string) {
  const elemento = /HTML(\w+)Element/.exec(externo)?.[1]?.toLowerCase();
  const nomes: Record<string, string> = { button: 'button', input: 'input', div: 'div', textarea: 'textarea', anchor: 'a', select: 'select' };
  const tag = elemento ? (nomes[elemento] ?? elemento) : null;
  const fora = /Omit<.+,\s*(.+)>$/.exec(externo)?.[1];
  return { tag, fora: fora?.replace(/'/g, '').split(/\s*\|\s*/) };
}

/**
 * Props table of a component, read from props.gerado.json (generated from the
 * TypeScript types by scripts/gerar-props.mjs). `padroes` fills in the default
 * that doesn't come out of the destructuring (e.g. it comes from a context).
 */
export function TabelaProps({ componente, padroes = {} }: { componente: string; padroes?: Record<string, string> }) {
  const { t, idioma } = useT();
  const descricao = (en: string) => TRADUCOES[idioma]?.[en] ?? en;
  const entrada = TODAS[componente];
  if (!entrada) return <Alert severity="danger" message={t('docs.comum.textos.semPropsGeradasPara', { componente })} />;
  if (!entrada.props.length)
    return (
      <p className="doc-props-nota">
        <C>{componente}</C>{rico(t('docs.comum.textos.naoTemPropsProprias'))}</p>
    );
  const registros = entrada.props.map((p) => ({ ...p, id: p.nome, padrao: p.padrao ?? padroes[p.nome] }));

  return (
    <div className="doc-props">
      <Table
        label={t('docs.comum.textos.propsDeComponente', { componente })}
        rows={registros}
        columns={[
          {
            field: 'nome',
            label: t('docs.comum.textos.prop'),
            width: '11rem',
            render: (p) => (
              <span className="doc-props-nome">
                <C>{p.nome}</C>
                {p.obrigatorio && <span className="doc-props-obrig" title={t('docs.comum.textos.obrigatoria')}>*</span>}
              </span>
            ),
          },
          { field: 'tipo', label: t('docs.comum.textos.tipo'), render: (p) => <C>{p.tipo}</C> },
          { field: 'padrao', label: t('docs.comum.textos.padrao'), width: '8rem', render: (p) => (p.padrao ? <C>{p.padrao}</C> : <span className="doc-props-vazio">—</span>) },
          {
            field: 'descricao',
            label: t('docs.comum.textos.descricao'),
            render: (p) => (
              <>
                <Texto texto={descricao(p.descricao)} />
                {p.de && <span className="doc-props-de">{t('docs.comum.textos.deDe', { de: p.de })}</span>}
              </>
            ),
          },
        ]}
      />
      {entrada.externos.map((externo) => {
        const { tag, fora } = nativo(externo);
        return (
          <p key={externo} className="doc-props-nota">
            {tag ? (
              <>{t('docs.comum.textos.aceitaTambemOsAtributos')}<C>{`<${tag}>`}</C>
                {fora?.length ? (
                  <>{t('docs.comum.textos.exceto')}{fora.map((f, i) => (
                      <span key={f}>
                        {i > 0 && ', '}
                        <C>{f}</C>
                      </span>
                    ))}
                    )
                  </>
                ) : null}{rico(t('docs.comum.textos.comoIdAriaE'))}</>
            ) : (
              <>{t('docs.comum.textos.estende')}<C>{externo}</C>.
              </>
            )}
          </p>
        );
      })}
      <p className="doc-props-nota">
        <span className="doc-props-obrig">*</span>{t('docs.comum.textos.obrigatoriaTabelaGeradaDos')}<C>{entrada.arquivo}</C>.
      </p>
    </div>
  );
}
