import { Component, useState, type ComponentType, type ReactNode } from 'react';
import { Alert, Button } from '../../src';
import { Code } from './Code';
import { useT } from '../i18n/useT';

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

/**
 * Live example + code. `id` = path in examples/ without the extension
 * (e.g. `button/Colors` → examples/button/Colors.tsx).
 */
export function Example({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  const { t } = useT();
  const [codeView, setCodeView] = useState(false);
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
          <Isolate>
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
