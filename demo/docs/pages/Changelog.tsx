import { Fragment, useMemo, type ReactNode } from 'react';
import CHANGELOG from '../../../CHANGELOG.md?raw';
import CHANGELOG_EN from '../../../CHANGELOG.en.md?raw';
import CHANGELOG_ES from '../../../CHANGELOG.es.md?raw';
import { useT } from '../../i18n/useT';
import { C, Code } from '../Code';
import { GuidePage } from '../DocPage';

/** Files of the repository (e.g. MIGRACAO-1.0.md) open on GitHub. */
const REPOSITORY = 'https://github.com/celkecursos/kole-react/blob/main/';

/** Text with `code`, **bold** and [links](file.md). */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((share, i) => {
        if (share.startsWith('`')) return <C key={i}>{share.slice(1, -1)}</C>;
        if (share.startsWith('**')) return <strong key={i}>{share.slice(2, -2)}</strong>;
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(share);
        if (link) {
          const href = /^[a-z]+:/i.test(link[2]) ? link[2] : REPOSITORY + link[2];
          return <a key={i} href={href} target="_blank" rel="noreferrer">{link[1]}</a>;
        }
        return <Fragment key={i}>{share}</Fragment>;
      })}
    </>
  );
}

/** CHANGELOG.md Markdown: headings, paragraphs, lists and fenced code blocks (what the file uses). */
function render(md: string): ReactNode[] {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];
  const closeList = () => {
    if (list.length) blocks.push(<ul key={blocks.length}>{list.map((l, i) => <li key={i}><Inline text={l} /></li>)}</ul>);
    list = [];
  };
  const closeParagraph = () => {
    if (paragraph.length) blocks.push(<p key={blocks.length}><Inline text={paragraph.join(' ')} /></p>);
    paragraph = [];
  };
  // fenced code block in progress: its language and lines
  let code: { language: string; rows: string[] } | null = null;
  for (const row of md.split('\n')) {
    const fence = /^```(\w*)\s*$/.exec(row);
    if (code) {
      if (fence) {
        blocks.push(<Code key={blocks.length} code={code.rows.join('\n')} language={code.language || 'text'} />);
        code = null;
      } else code.rows.push(row.replace(/\r$/, ''));
      continue;
    }
    if (fence) {
      closeList();
      closeParagraph();
      code = { language: fence[1], rows: [] };
      continue;
    }
    if (/^#\s/.test(row)) continue; // "# Changelog" is already the page title
    const title = /^(#{2,3})\s+(.*)/.exec(row);
    const item = /^[-*]\s+(.*)/.exec(row);
    if (title) {
      closeList();
      closeParagraph();
      const Tag = title[1].length === 2 ? 'h2' : 'h3';
      blocks.push(<Tag key={blocks.length}><Inline text={title[2]} /></Tag>);
    } else if (item) {
      closeParagraph();
      list.push(item[1]);
    } else if (/^\s+\S/.test(row) && list.length) {
      list[list.length - 1] += ' ' + row.trim();
    } else if (row.trim() === '') {
      closeList();
      closeParagraph();
    } else {
      closeList();
      paragraph.push(row.trim());
    }
  }
  closeList();
  closeParagraph();
  return blocks;
}

/** Each language's CHANGELOG (pt-BR is the original; the others are translations of it). */
const PER_LANGUAGE: Record<string, string> = { en: CHANGELOG_EN, es: CHANGELOG_ES };

export function DocChangelog() {
  const { language } = useT();
  const content = useMemo(() => render(PER_LANGUAGE[language] ?? CHANGELOG), [language]);
  return (
    <GuidePage page="changelog" icon="history">
      <div className="doc-md">{content}</div>
    </GuidePage>
  );
}
