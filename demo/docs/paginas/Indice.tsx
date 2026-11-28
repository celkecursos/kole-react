import type { ChaveTexto } from '../../i18n/tipos';
import { useT } from '../../i18n/useT';
import { CATEGORIAS, rotaComponente } from '../nav';
import { PaginaGuia, Secao } from '../PaginaDoc';

const TOTAL = CATEGORIAS.reduce((n, c) => n + c.items.length, 0);

/** `menu.docs.itens.campoTexto` → `docs.campoTexto.textos.descricao` (the index's short line). */
const descricaoDe = (chave: string) => `docs.${chave.split('.').pop()}.textos.descricao` as ChaveTexto;

export function DocIndice() {
  const { t, tp } = useT();
  return (
    <PaginaGuia pagina="indice" icone="layers" resumo={tp('docs.indice.textos.resumo', TOTAL)}>
      {CATEGORIAS.map((c) => (
        // the id (anchor) follows the pt-BR label: the section link doesn't change with the language
        <Secao key={c.label} id={c.label.toLowerCase().replace(/\s+/g, '-')} titulo={t(c.chave)}>
          <div className="doc-indice">
            {c.items.map((i) => (
              <a key={i.slug} className="doc-indice-item" href={`#${rotaComponente(i.slug)}`}>
                {t(i.chave)}
                <span className="doc-indice-desc">{t(descricaoDe(i.chave))}</span>
              </a>
            ))}
          </div>
        </Secao>
      ))}
    </PaginaGuia>
  );
}
