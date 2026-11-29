import { Alert, Table } from '../../src';
import { C } from './Code';
import PROPS from './props.generated.json';
import PROPS_PT from './props.pt-BR.json';
import PROPS_ES from './props.es.json';
import { useT } from '../i18n/useT';
import { rich } from '../i18n/rich';

type Prop = { name: string; type: string; required: boolean; default?: string; description: string; from?: string };
type TabEntry = { interface: string; file: string; external: string[]; props: Prop[] };
const ALL = PROPS as Record<string, TabEntry>;

/**
 * Translated descriptions (checked by scripts/generate-props.mjs): the key is the English JSDoc text,
 * so a changed JSDoc has no translation and shows in English until someone translates it again.
 */
const TRANSLATIONS: Record<string, Record<string, string>> = { 'pt-BR': PROPS_PT, es: PROPS_ES };

/** Description with `code` in backticks. */
function Text({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((share, i) => (share.startsWith('`') ? <C key={i}>{share.slice(1, -1)}</C> : share))}
    </>
  );
}

/** Note about the accepted native attributes (`Omit<ButtonHTMLAttributes<…>, 'children'>` → `<button>`). */
function native(outer: string) {
  const element = /HTML(\w+)Element/.exec(outer)?.[1]?.toLowerCase();
  const names: Record<string, string> = { button: 'button', input: 'input', div: 'div', textarea: 'textarea', anchor: 'a', select: 'select' };
  const tag = element ? (names[element] ?? element) : null;
  const outside = /Omit<.+,\s*(.+)>$/.exec(outer)?.[1];
  return { tag, outside: outside?.replace(/'/g, '').split(/\s*\|\s*/) };
}

/**
 * Props table of a component, read from props.generated.json (generated from the
 * TypeScript types by scripts/generate-props.mjs). `padroes` fills in the default
 * that doesn't come out of the destructuring (e.g. it comes from a context).
 */
export function TableProps({ component, defaults = {} }: { component: string; defaults?: Record<string, string> }) {
  const { t, language } = useT();
  const description = (en: string) => TRANSLATIONS[language]?.[en] ?? en;
  const entry = ALL[component];
  if (!entry) return <Alert severity="danger" message={t('docs.common.texts.noPropsGeneratedRun', { component })} />;
  if (!entry.props.length)
    return (
      <p className="doc-props-note">
        <C>{component}</C>{rich(t('docs.common.texts.hasNoPropsOwn'))}</p>
    );
  const records = entry.props.map((p) => ({ ...p, id: p.name, fallback: p.default ?? defaults[p.name] }));

  return (
    <div className="doc-props">
      <Table
        label={t('docs.common.texts.props', { component })}
        rows={records}
        columns={[
          {
            field: 'name',
            label: t('docs.common.texts.prop'),
            width: '11rem',
            render: (p) => (
              <span className="doc-props-name">
                <C>{p.name}</C>
                {p.required && <span className="doc-props-required" title={t('docs.common.texts.required')}>*</span>}
              </span>
            ),
          },
          { field: 'type', label: t('docs.common.texts.type'), render: (p) => <C>{p.type}</C> },
          { field: 'fallback', label: t('docs.common.texts.default'), width: '8rem', render: (p) => (p.fallback ? <C>{p.fallback}</C> : <span className="doc-props-empty">—</span>) },
          {
            field: 'description',
            label: t('docs.common.texts.description'),
            render: (p) => (
              <>
                <Text text={description(p.description)} />
                {p.from && <span className="doc-props-from">{t('docs.common.texts.from', { from: p.from })}</span>}
              </>
            ),
          },
        ]}
      />
      {entry.external.map((outer) => {
        const { tag, outside } = native(outer);
        return (
          <p key={outer} className="doc-props-note">
            {tag ? (
              <>{t('docs.common.texts.alsoAcceptsNativeAttributes')}<C>{`<${tag}>`}</C>
                {outside?.length ? (
                  <>{t('docs.common.texts.except')}{outside.map((f, i) => (
                      <span key={f}>
                        {i > 0 && ', '}
                        <C>{f}</C>
                      </span>
                    ))}
                    )
                  </>
                ) : null}{rich(t('docs.common.texts.suchIdAriaEvents'))}</>
            ) : (
              <>{t('docs.common.texts.extends')}<C>{outer}</C>.
              </>
            )}
          </p>
        );
      })}
      <p className="doc-props-note">
        <span className="doc-props-required">*</span>{t('docs.common.texts.requiredTableGeneratedTypes')}<C>{entry.file}</C>.
      </p>
    </div>
  );
}
