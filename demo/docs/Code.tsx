import { Button, useToast } from '../../src';

/** Code block with a copy button. */
export function Code({ code: codigo, language = 'tsx' }: { code: string; language?: string }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      toast.success('Código copiado');
    } catch {
      toast.danger('Não deu para copiar', 'Selecione o código e copie manualmente.');
    }
  };
  return (
    <div className="doc-code">
      <div className="doc-code-bar">
        <span className="doc-code-lang">{language}</span>
        <Button icon="copy" appearance="text" size="small" tooltip="Copiar código" aria-label="Copiar código" onClick={copy} />
      </div>
      <pre>
        <code>{codigo}</code>
      </pre>
    </div>
  );
}

/** Inline code (prop name, value). */
export function C({ children }: { children: string }) {
  return <code className="doc-c">{children}</code>;
}
