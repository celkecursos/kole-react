import { useT } from '../i18n/useT';
import { translateCode } from '../i18n/content';
import { Button, useToast } from '../../src';

/** Code block with a copy button. */
export function Code({ code: source, language = 'tsx' }: { code: string; language?: string }) {
  const toast = useToast();
  const { language: lang, tc } = useT();
  // the pt-BR sample texts of the code in the chosen language (what is copied is what is shown)
  const code = translateCode(lang, source);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(tc('Código copiado'));
    } catch {
      toast.danger(tc('Não deu para copiar'), tc('Selecione o código e copie manualmente.'));
    }
  };
  return (
    <div className="doc-code">
      <div className="doc-code-bar">
        <span className="doc-code-lang">{language}</span>
        <Button icon="copy" appearance="text" size="small" tooltip={tc('Copiar código')} aria-label={tc('Copiar código')} onClick={copy} />
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

/** Inline code (prop name, value). */
export function C({ children }: { children: string }) {
  return <code className="doc-c">{children}</code>;
}
