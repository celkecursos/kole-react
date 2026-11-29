import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { Collapsible } from '../Collapsible/Collapsible';
import './Sources.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { pluralize } from '../../i18n/languages';

export interface SourceItem {
  id: string;
  /** Name of the source (document, page, article…). */
  title: ReactNode;
  /** Short line next to the title (e.g. "Página 3"). */
  detail?: ReactNode;
  /** Quoted excerpt; shows truncated, with an option to expand. */
  excerpt?: ReactNode;
  /** Makes the title a link (opens in a new tab). */
  href?: string;
}

export interface SourcesProps {
  items: SourceItem[];
  /** Starts open. */
  defaultOpen?: boolean;
  /** Text of the button that opens the list. Default: "3 fontes". */
  label?: (quantity: number) => ReactNode;
  showMoreLabel?: string;
  showLessLabel?: string;
  className?: string;
}

function Excerpt({ children, more, less }: { children: ReactNode; more: string; less: string }) {
  const el = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [clipped, setClipped] = useState(false);

  // only offers "show more" if the excerpt goes past the visible lines
  useLayoutEffect(() => {
    const t = el.current;
    if (!t) return;
    const measure = () => !open && setClipped(t.scrollHeight > t.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(t);
    return () => ro.disconnect();
  }, [open, children]);

  return (
    <>
      <div ref={el} className={cx('kl-sources-excerpt', open && 'is-open')}>
        {children}
      </div>
      {(clipped || open) && (
        <button type="button" className="kl-sources-more" aria-expanded={open} onClick={() => setOpen((a) => !a)}>
          {open ? less : more}
        </button>
      )}
    </>
  );
}

/** Collapsible list of a message's sources/citations (goes in `Message`'s `footer`). */
export function Sources({
  items,
  defaultOpen: initialOpen = false,
  label: labelProp,
  showMoreLabel: showMoreLabelProp,
  showLessLabel: showLessLabelProp,
  className,
}: SourcesProps) {
  const t = useMessages();
  const language = useLanguage();
  const label = labelProp ?? ((n: number) => pluralize(language, n, t.sources.count));
  const showMoreLabel = showMoreLabelProp ?? t.sources.showMore;
  const showLessLabel = showLessLabelProp ?? t.sources.showLess;
  const id = useId();
  const [open, setOpen] = useState(initialOpen);
  if (!items.length) return null;

  return (
    <div className={cx('kl-sources', open && 'is-open', className)}>
      <button type="button" className="kl-sources-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen((a) => !a)}>
        <Icon icon="file-text" />
        <span>{label(items.length)}</span>
        <Icon icon="chevron-down" className="kl-sources-arrow" />
      </button>
      <Collapsible open={open} id={id}>
        <ol className="kl-sources-list">
          {items.map((item, i) => (
            <li key={item.id} className="kl-sources-item">
              <span className="kl-sources-num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="kl-sources-body">
                <div className="kl-sources-head">
                  {item.href ? (
                    <a className="kl-sources-title" href={item.href} target="_blank" rel="noopener noreferrer">
                      {item.title}
                      <Icon icon="external-link" />
                    </a>
                  ) : (
                    <span className="kl-sources-title">{item.title}</span>
                  )}
                  {item.detail && <span className="kl-sources-detail">{item.detail}</span>}
                </div>
                {item.excerpt && (
                  <Excerpt more={showMoreLabel} less={showLessLabel}>
                    {item.excerpt}
                  </Excerpt>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Collapsible>
    </div>
  );
}
