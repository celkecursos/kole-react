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
export function TableOfContents({ items, title: titleProp, className }: TableOfContentsProps) {
  const t = useMessages();
  const title = titleProp ?? t.site.onThisPage;
  const [current, setCurrent] = useState(items[0]?.id);

  useEffect(() => {
    const targets = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    // the section being read is the last one whose heading has passed the top of the window; at the end
    // of the page, the last one (a short section at the end never reaches the top)
    const goTo = () => {
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const passed = targets.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.3);
      setCurrent((end ? targets[targets.length - 1] : (passed[passed.length - 1] ?? targets[0])).id);
    };
    const io = new IntersectionObserver(goTo, { rootMargin: '0px 0px -70% 0px' });
    targets.forEach((el) => io.observe(el));
    window.addEventListener('scroll', goTo, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', goTo);
    };
  }, [items]);

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    // focus goes along, so keyboard and screen reader continue from there
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    setCurrent(id);
  };

  return (
    <nav className={cx('kl-toc', className)} aria-label={title}>
      <div className="kl-toc-title">{title}</div>
      <ol className="kl-toc-list">
        {items.map((i) => (
          <li key={i.id}>
            <a className={cx('kl-toc-link', current === i.id && 'is-current')} href={`#${i.id}`} aria-current={current === i.id ? 'location' : undefined} onClick={(e) => go(e, i.id)}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
