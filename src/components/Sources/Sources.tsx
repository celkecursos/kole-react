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
  label?: (quantidade: number) => ReactNode;
  showMoreLabel?: string;
  showLessLabel?: string;
  className?: string;
}

function Trecho({ children, mais, menos }: { children: ReactNode; mais: string; menos: string }) {
  const el = useRef<HTMLDivElement>(null);
  const [aberto, setAberto] = useState(false);
  const [cortado, setCortado] = useState(false);

  // only offers "show more" if the excerpt goes past the visible lines
  useLayoutEffect(() => {
    const t = el.current;
    if (!t) return;
    const medir = () => !aberto && setCortado(t.scrollHeight > t.clientHeight + 1);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(t);
    return () => ro.disconnect();
  }, [aberto, children]);

  return (
    <>
      <div ref={el} className={cx('kl-sources-excerpt', aberto && 'is-aberto')}>
        {children}
      </div>
      {(cortado || aberto) && (
        <button type="button" className="kl-sources-more" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
          {aberto ? menos : mais}
        </button>
      )}
    </>
  );
}

/** Collapsible list of a message's sources/citations (goes in `Message`'s `footer`). */
export function Sources({
  items: itens,
  defaultOpen: abertoInicial = false,
  label: rotuloProp,
  showMoreLabel: rotuloMostrarMaisProp,
  showLessLabel: rotuloMostrarMenosProp,
  className,
}: SourcesProps) {
  const t = useMessages();
  const idioma = useLanguage();
  const rotulo = rotuloProp ?? ((n: number) => pluralize(idioma, n, t.referencias.quantas));
  const rotuloMostrarMais = rotuloMostrarMaisProp ?? t.referencias.mostrarTrecho;
  const rotuloMostrarMenos = rotuloMostrarMenosProp ?? t.referencias.mostrarMenos;
  const id = useId();
  const [aberto, setAberto] = useState(abertoInicial);
  if (!itens.length) return null;

  return (
    <div className={cx('kl-sources', aberto && 'is-aberto', className)}>
      <button type="button" className="kl-sources-trigger" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto((a) => !a)}>
        <Icon icon="file-text" />
        <span>{rotulo(itens.length)}</span>
        <Icon icon="chevron-down" className="kl-sources-arrow" />
      </button>
      <Collapsible open={aberto} id={id}>
        <ol className="kl-sources-list">
          {itens.map((item, i) => (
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
                  <Trecho mais={rotuloMostrarMais} menos={rotuloMostrarMenos}>
                    {item.excerpt}
                  </Trecho>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Collapsible>
    </div>
  );
}
