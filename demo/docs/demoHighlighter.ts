/*
 * A DEMO highlighter (the Code block page): only to show the --code-* colors without a dependency.
 * It splits the code in the same .token.* spans Prism writes, through createElement/textContent.
 * A real app registers Prism. It acts only inside [data-demo-highlight]: the code of the docs
 * pages stays plain. Same as kole-laravel's workbench (workbench.js).
 */
const TOKENS: [string, RegExp][] = [
  ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/y],
  ['string', /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/y],
  ['tag', /<\/?[a-zA-Z][\w:-]*|\/?>/y],
  ['variable', /\$\w+/y],
  ['number', /\b\d+(?:\.\d+)?\b/y],
  ['keyword', /\b(?:function|fn|return|if|else|foreach|for|as|echo|new|class|public|private|protected|static|const|let|var|await|async|import|from|use|namespace|true|false|null|select|from|where|order by)\b/y],
  ['class-name', /\b[A-Z]\w*(?=::|\s*\(|\s+\$)/y],
  ['function', /\b[a-zA-Z_]\w*(?=\s*\()/y],
  ['operator', /=>|->|::|===?|!==?|&&|\|\||[+\-*/%=<>!?]/y],
  ['punctuation', /[{}[\]();,.:]/y],
];

export function demoHighlight(code: HTMLElement) {
  if (!code.closest('[data-demo-highlight]')) return;
  const text = code.textContent ?? '';
  const out = document.createDocumentFragment();
  let plain = '';
  let i = 0;
  const flush = () => {
    if (plain) out.append(plain);
    plain = '';
  };
  while (i < text.length) {
    let hit: [string, string] | null = null;
    for (const [type, re] of TOKENS) {
      re.lastIndex = i;
      const m = re.exec(text);
      if (m && m[0]) {
        hit = [type, m[0]];
        break;
      }
    }
    if (!hit) {
      plain += text[i++];
      continue;
    }
    flush();
    const span = document.createElement('span');
    span.className = `token ${hit[0]}`;
    span.textContent = hit[1];
    out.append(span);
    i += hit[1].length;
  }
  flush();
  code.replaceChildren(out);
}
