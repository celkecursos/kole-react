import type { TextKey } from '../../i18n/types';
import { useT } from '../../i18n/useT';
import { CATEGORIES, componentRoute } from '../nav';
import { GuidePage, Section } from '../DocPage';

const TOTAL = CATEGORIES.reduce((n, c) => n + c.items.length, 0);

/** `menu.docs.items.textField` → `docs.textField.texts.description` (the index's short line). */
const descriptionOf = (key: string) => `docs.${key.split('.').pop()}.texts.description` as TextKey;

export function IndexDoc() {
  const { t, tp } = useT();
  return (
    <GuidePage page="index" icon="layers" summary={tp('docs.index.texts.summary', TOTAL)}>
      {CATEGORIES.map((c) => (
        // the id (anchor) follows the pt-BR label: the section link doesn't change with the language
        <Section key={c.label} id={c.label.toLowerCase().replace(/\s+/g, '-')} title={t(c.key)}>
          <div className="doc-index">
            {c.items.map((i) => (
              <a key={i.slug} className="doc-index-item" href={`#${componentRoute(i.slug)}`}>
                {t(i.key)}
                <span className="doc-index-desc">{t(descriptionOf(i.key))}</span>
              </a>
            ))}
          </div>
        </Section>
      ))}
    </GuidePage>
  );
}
