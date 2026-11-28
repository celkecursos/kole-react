import { Fragment, useMemo, type ReactNode } from 'react';
import CHANGELOG from '../../../CHANGELOG.md?raw';
import CHANGELOG_EN from '../../../CHANGELOG.en.md?raw';
import CHANGELOG_ES from '../../../CHANGELOG.es.md?raw';
import { useT } from '../../i18n/useT';
import { C, Codigo } from '../Codigo';
import { PaginaGuia } from '../PaginaDoc';

/** Text with `code` and **bold**. */
function Inline({ texto }: { texto: string }) {
  return (
    <>
      {texto.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((parte, i) => {
        if (parte.startsWith('`')) return <C key={i}>{parte.slice(1, -1)}</C>;
        if (parte.startsWith('**')) return <strong key={i}>{parte.slice(2, -2)}</strong>;
        return <Fragment key={i}>{parte}</Fragment>;
      })}
    </>
  );
}

/** CHANGELOG.md Markdown: headings, paragraphs, lists and fenced code blocks (what the file uses). */
function renderizar(md: string): ReactNode[] {
  const blocos: ReactNode[] = [];
  let lista: string[] = [];
  let paragrafo: string[] = [];
  const fecharLista = () => {
    if (lista.length) blocos.push(<ul key={blocos.length}>{lista.map((l, i) => <li key={i}><Inline texto={l} /></li>)}</ul>);
    lista = [];
  };
  const fecharParagrafo = () => {
    if (paragrafo.length) blocos.push(<p key={blocos.length}><Inline texto={paragrafo.join(' ')} /></p>);
    paragrafo = [];
  };
  // fenced code block in progress: its language and lines
  let codigo: { linguagem: string; linhas: string[] } | null = null;
  for (const linha of md.split('\n')) {
    const cerca = /^```(\w*)\s*$/.exec(linha);
    if (codigo) {
      if (cerca) {
        blocos.push(<Codigo key={blocos.length} codigo={codigo.linhas.join('\n')} linguagem={codigo.linguagem || 'text'} />);
        codigo = null;
      } else codigo.linhas.push(linha.replace(/\r$/, ''));
      continue;
    }
    if (cerca) {
      fecharLista();
      fecharParagrafo();
      codigo = { linguagem: cerca[1], linhas: [] };
      continue;
    }
    if (/^#\s/.test(linha)) continue; // "# Changelog" is already the page title
    const titulo = /^(#{2,3})\s+(.*)/.exec(linha);
    const item = /^[-*]\s+(.*)/.exec(linha);
    if (titulo) {
      fecharLista();
      fecharParagrafo();
      const Tag = titulo[1].length === 2 ? 'h2' : 'h3';
      blocos.push(<Tag key={blocos.length}><Inline texto={titulo[2]} /></Tag>);
    } else if (item) {
      fecharParagrafo();
      lista.push(item[1]);
    } else if (/^\s+\S/.test(linha) && lista.length) {
      lista[lista.length - 1] += ' ' + linha.trim();
    } else if (linha.trim() === '') {
      fecharLista();
      fecharParagrafo();
    } else {
      fecharLista();
      paragrafo.push(linha.trim());
    }
  }
  fecharLista();
  fecharParagrafo();
  return blocos;
}

/** Each language's CHANGELOG (pt-BR is the original; the others are translations of it). */
const POR_IDIOMA: Record<string, string> = { en: CHANGELOG_EN, es: CHANGELOG_ES };

export function DocChangelog() {
  const { idioma } = useT();
  const conteudo = useMemo(() => renderizar(POR_IDIOMA[idioma] ?? CHANGELOG), [idioma]);
  return (
    <PaginaGuia pagina="changelog" icone="history">
      <div className="doc-md">{conteudo}</div>
    </PaginaGuia>
  );
}
