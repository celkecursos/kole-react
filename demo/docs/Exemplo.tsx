import { Component, useState, type ComponentType, type ReactNode } from 'react';
import { Alert, Button } from '../../src';
import { Codigo } from './Codigo';
import { useT } from '../i18n/useT';

// Each file in exemplos/ is both the example that runs and the code the page shows.
const MODULOS = import.meta.glob<{ default: ComponentType }>('./exemplos/**/*.tsx', { eager: true });
const FONTES = import.meta.glob<string>('./exemplos/**/*.tsx', { eager: true, query: '?raw', import: 'default' });

/** An example that breaks shows the error in its place, without bringing the page down. */
class Isolar extends Component<{ children: ReactNode }, { erro: Error | null }> {
  state = { erro: null as Error | null };
  static getDerivedStateFromError(erro: Error) {
    return { erro };
  }
  render() {
    return this.state.erro ? <Alert severity="danger" title="O exemplo falhou" message={this.state.erro.message} /> : this.props.children;
  }
}

/** The code as the app would write it: importing from the package, not from the demo's src/. */
function comoNoApp(fonte: string) {
  return fonte.replace(/from '(\.\.\/)+src'/g, "from '@celke/kole-react'").trim();
}

/**
 * Live example + code. `id` = path in exemplos/ without the extension
 * (e.g. `botao/Cores` → exemplos/botao/Cores.tsx).
 */
export function Exemplo({ id, titulo, children }: { id: string; titulo: string; children?: ReactNode }) {
  const { t } = useT();
  const [verCodigo, setVerCodigo] = useState(false);
  const chave = `./exemplos/${id}.tsx`;
  const Componente = MODULOS[chave]?.default;
  const fonte = FONTES[chave];
  if (!Componente || fonte === undefined) return <Alert severity="danger" message={t('docs.comum.textos.exemploNaoEncontradoChave', { chave })} />;

  return (
    <section className="doc-exemplo" id={id.split('/').pop()?.toLowerCase()}>
      <h3 className="doc-exemplo-titulo">{titulo}</h3>
      {children && <div className="doc-exemplo-desc">{children}</div>}
      <div className="doc-exemplo-caixa">
        <div className="doc-exemplo-preview">
          <Isolar>
            <Componente />
          </Isolar>
        </div>
        <div className="doc-exemplo-rodape">
          <Button
            label={verCodigo ? t('docs.comum.textos.ocultarCodigo') : t('docs.comum.textos.verCodigo')}
            icon="code"
            appearance="text"
            size="small"
            aria-expanded={verCodigo}
            onClick={() => setVerCodigo((v) => !v)}
          />
        </div>
        {verCodigo && <Codigo codigo={comoNoApp(fonte)} />}
      </div>
    </section>
  );
}
