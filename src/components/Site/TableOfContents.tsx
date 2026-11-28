import { useEffect, useState, type MouseEvent } from 'react';
import { cx } from '../../utils/cx';
import './TableOfContents.css';
import { useMessages } from '../../i18n/context';

export interface TocItem {
  /** `id` of the section heading on the page. */
  id: string;
  label: string;
}

export interface TableOfContentsProps {
  items: TocItem[];
  /** Default: "Nesta página". */
  title?: string;
  className?: string;
}

/**
 * Table of contents for a long page (terms, policy, documentation): links to the
 * sections, with the section being read marked. Scrolls to the section without changing the
 * address, so it also works in apps with `#hash` routes.
 */
export function TableOfContents({ items: itens, title: tituloProp, className }: TableOfContentsProps) {
  const t = useMessages();
  const titulo = tituloProp ?? t.site.nestaPagina;
  const [atual, setAtual] = useState(itens[0]?.id);

  useEffect(() => {
    const alvos = itens.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!alvos.length || typeof IntersectionObserver === 'undefined') return;
    // the section being read is the last one whose heading has passed the top of the window; at the end
    // of the page, the last one (a short section at the end never reaches the top)
    const ver = () => {
      const fim = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const passou = alvos.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.3);
      setAtual((fim ? alvos[alvos.length - 1] : (passou[passou.length - 1] ?? alvos[0])).id);
    };
    const io = new IntersectionObserver(ver, { rootMargin: '0px 0px -70% 0px' });
    alvos.forEach((el) => io.observe(el));
    window.addEventListener('scroll', ver, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', ver);
    };
  }, [itens]);

  const ir = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const alvo = document.getElementById(id);
    if (!alvo) return;
    e.preventDefault();
    alvo.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    // focus goes along, so keyboard and screen reader continue from there
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
    setAtual(id);
  };

  return (
    <nav className={cx('kl-toc', className)} aria-label={titulo}>
      <div className="kl-toc-title">{titulo}</div>
      <ol className="kl-toc-list">
        {itens.map((i) => (
          <li key={i.id}>
            <a className={cx('kl-toc-link', atual === i.id && 'is-atual')} href={`#${i.id}`} aria-current={atual === i.id ? 'location' : undefined} onClick={(e) => ir(e, i.id)}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
