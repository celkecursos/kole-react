import { Children, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { useCodeCopy } from '../CodeBlock/CodeCopy';
import { highlightCode, languageLabel, languageOf, useCodeHighlighterVersion } from '../CodeBlock/highlight';
import './ArticleContent.css';
import '../CodeBlock/CodeBlock.css';

export interface ArticleContentProps {
  /** Plain HTML for the text: `p`, `h2`, `h3`, `ul`, `ol`, `blockquote`, `a`, `img`, `figure`, `pre`. */
  children?: ReactNode;
  /**
   * The text as an HTML string (a post saved by an editor), ALREADY SANITIZED by the app. Takes
   * the place of `children`.
   */
  html?: string;
  /**
   * Each `pre > code` of the text gets the CodeBlock layout: language (from the `language-*`
   * class), Copy button, scroll and the app's highlighter (`setCodeHighlighter`). Default: `true`.
   */
  codeBlocks?: boolean;
  className?: string;
}

type CodeProps = { className?: string; children?: ReactNode };

/** `<pre><code class="language-php">…</code></pre>` written in JSX → CodeBlock. */
function toCodeBlock(node: ReactNode, key: number): ReactNode {
  if (!isValidElement(node) || node.type !== 'pre') return node;
  const pre = node as ReactElement<CodeProps>;
  const inner = Children.toArray(pre.props.children);
  const code = inner.length === 1 && isValidElement(inner[0]) && inner[0].type === 'code' ? (inner[0] as ReactElement<CodeProps>) : null;
  const text = Children.toArray(code ? code.props.children : pre.props.children);
  // only plain text: a pre with elements inside (already highlighted by hand) stays as it is
  if (!text.every((t) => typeof t === 'string' || typeof t === 'number')) return node;
  const language = languageOf(code?.props.className, pre.props.className);
  return <CodeBlock key={pre.key ?? key} code={text.join('')} language={languageLabel(language) || undefined} />;
}

/** Unique across runs of the effect: a new `html` gets new bars. */
let nextId = 0;

interface MountedCode {
  id: number;
  top: HTMLElement;
  live: HTMLElement;
  pre: HTMLElement;
  language: string;
}

/** The bar (language + Copy) of a pre of the HTML, drawn by React inside the DOM made by the effect. */
function CodeBar({ block }: { block: MountedCode }) {
  const { button, announcement } = useCodeCopy(() => (block.pre.querySelector('code') ?? block.pre).textContent ?? '');
  return (
    <>
      {createPortal(
        <>
          <span className="kl-code-block-lang">{block.language}</span>
          {button}
        </>,
        block.top,
      )}
      {createPortal(announcement, block.live)}
    </>
  );
}

/**
 * Reading area for posts and text pages (terms, privacy): a width of
 * about 70 characters and the style of common elements. Markdown converted to
 * HTML by the app must arrive already sanitized. The code of the text gets the
 * CodeBlock layout (`codeBlocks`).
 */
export function ArticleContent({ children, html, codeBlocks = true, className }: ArticleContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState<MountedCode[]>([]);
  const highlighter = useCodeHighlighterVersion();

  // HTML string: React doesn't manage what's inside dangerouslySetInnerHTML, so the effect wraps
  // each pre in the CodeBlock structure; when `html` changes, React writes it again and this runs again
  useEffect(() => {
    const root = ref.current;
    if (!root || html === undefined || !codeBlocks) {
      setMounted((m) => (m.length ? [] : m));
      return;
    }
    const blocks: MountedCode[] = [];
    root.querySelectorAll('pre').forEach((pre) => {
      const code = pre.querySelector(':scope > code');
      const language = languageOf(code?.className, pre.className);
      // already wrapped by a previous run (StrictMode runs the effect twice): reuse the block
      if (pre.hasAttribute('data-kl-code-ready')) {
        const host = pre.parentElement;
        const top = host?.querySelector<HTMLElement>(':scope > .kl-code-block-top');
        const live = host?.querySelector<HTMLElement>(':scope > .kl-sr');
        if (top && live) blocks.push({ id: nextId++, top, live, pre, language: languageLabel(language) });
        return;
      }
      if (pre.closest('.kl-code-block')) return;
      pre.setAttribute('data-kl-code-ready', '');
      const block = document.createElement('div');
      block.className = 'kl-code-block';
      if (language) block.setAttribute('data-language', language);
      const top = document.createElement('div');
      top.className = 'kl-code-block-top';
      const live = document.createElement('span');
      live.className = 'kl-sr';
      live.setAttribute('aria-live', 'polite');
      pre.before(block);
      pre.classList.add('kl-code-block-pre');
      if (!pre.hasAttribute('tabindex')) pre.setAttribute('tabindex', '0');
      block.append(top, pre, live);
      blocks.push({ id: nextId++, top, live, pre, language: languageLabel(language) });
    });
    setMounted(blocks);
  }, [html, codeBlocks]);

  // colors: the code of the HTML (the JSX one is colored by its own CodeBlock)
  useEffect(() => {
    mounted.forEach((b) => highlightCode(b.pre.querySelector<HTMLElement>(':scope > code')));
  }, [mounted, highlighter]);

  if (html !== undefined) {
    return (
      <>
        <div ref={ref} className={cx('kl-article', className)} dangerouslySetInnerHTML={{ __html: html }} />
        {mounted.map((b) => (
          <CodeBar key={b.id} block={b} />
        ))}
      </>
    );
  }

  return (
    <div ref={ref} className={cx('kl-article', className)}>
      {codeBlocks ? Children.map(children, (child, i) => (isValidElement(child) && child.type === 'pre' ? toCodeBlock(child, i) : child)) : children}
    </div>
  );
}

