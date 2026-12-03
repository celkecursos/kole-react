import { Component, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { Alert, Button } from '../../src';
import type { Language } from '../../src/i18n/languages';
import { Code } from './Code';
import { useT } from '../i18n/useT';
import { translateLoose } from '../i18n/content';

// Each file in examples/ is both the example that runs and the code the page shows.
const MODULES = import.meta.glob<{ default: ComponentType }>('./examples/**/*.tsx', { eager: true });
const SOURCES = import.meta.glob<string>('./examples/**/*.tsx', { eager: true, query: '?raw', import: 'default' });

/** An example that breaks shows the error in its place, without bringing the page down. */
class Isolate extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? <Alert severity="danger" title="O exemplo falhou" message={this.state.error.message} /> : this.props.children;
  }
}

/** The code as the app would write it: importing from the package, not from the demo's src/. */
function asInApp(source: string) {
  return source.replace(/from '(\.\.\/)+src'/g, "from '@celke/kole-react'").trim();
}

/* ---------- live preview in the active language ---------- */

const ATTRIBUTES = ['aria-label', 'title', 'placeholder', 'alt', 'data-tooltip'];

/**
 * Swaps the pt-BR sample texts of the examples for the active language's ones, in the DOM.
 * It watches the whole document (dialogs, menus, toasts and tooltips open outside the
 * example box) and keeps the translation when React updates a text.
 */
function startPreviewTranslation(language: Language): () => void {
  const tr = (s: string) => translateLoose(language, s);
  const text = (node: Text) => {
    const raw = node.data;
    const s = raw.trim();
    if (!s) return;
    const out = tr(s);
    if (out !== s) node.data = raw.replace(s, out);
  };
  const element = (el: Element) => {
    for (const a of ATTRIBUTES) {
      const v = el.getAttribute(a);
      if (v) {
        const out = tr(v);
        if (out !== v) el.setAttribute(a, out);
      }
    }
  };
  const walk = (root: Node) => {
    if (root instanceof Text) return text(root);
    if (!(root instanceof Element)) return;
    // the page's own texts (menu, headings, code blocks) are already in the language
    if (root.closest('pre, code, .doc-props')) return;
    element(root);
    const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (n) => (n instanceof Element && n.matches('pre, code, .doc-props') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = it.nextNode(); n; n = it.nextNode()) n instanceof Text ? text(n) : element(n as Element);
  };
  walk(document.body);
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') text(r.target as Text);
      else if (r.type === 'attributes') element(r.target as Element);
      else r.addedNodes.forEach(walk);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  return () => observer.disconnect();
}

/** One observer for the whole page, while at least one example is on screen. */
let users = 0;
let stop: (() => void) | null = null;
let activeLanguage: Language | null = null;
export function usePreviewTranslation(language: Language) {
  useEffect(() => {
    users += 1;
    if (activeLanguage !== language) {
      stop?.();
      stop = language === 'pt-BR' ? null : startPreviewTranslation(language);
      activeLanguage = language;
    }
    return () => {
      users -= 1;
      if (users === 0) {
        stop?.();
        stop = null;
        activeLanguage = null;
      }
    };
  }, [language]);
}

/**
 * Live example + code. `id` = path in examples/ without the extension
 * (e.g. `button/Colors` → examples/button/Colors.tsx).
 */
export function Example({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  const { t, language } = useT();
  const [codeView, setCodeView] = useState(false);
  usePreviewTranslation(language);
  const key = `./examples/${id}.tsx`;
  const Componente = MODULES[key]?.default;
  const source = SOURCES[key];
  if (!Componente || source === undefined) return <Alert severity="danger" message={t('docs.common.texts.exampleNotFound', { key })} />;

  return (
    <section className="doc-example" id={id.split('/').pop()?.toLowerCase()}>
      <h3 className="doc-example-title">{title}</h3>
      {children && <div className="doc-example-desc">{children}</div>}
      <div className="doc-example-box">
        <div className="doc-example-preview">
          {/* key: switching the language remounts the example, so its texts start in pt-BR and get translated */}
          <Isolate key={language}>
            <Componente />
          </Isolate>
        </div>
        <div className="doc-example-footer">
          <Button
            label={codeView ? t('docs.common.texts.hideCode') : t('docs.common.texts.showCode')}
            icon="code"
            appearance="text"
            size="small"
            aria-expanded={codeView}
            onClick={() => setCodeView((v) => !v)}
          />
        </div>
        {codeView && <Code code={asInApp(source)} />}
      </div>
    </section>
  );
}
