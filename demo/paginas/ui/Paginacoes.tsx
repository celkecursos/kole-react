import { useState } from 'react';
import { PageHeader, Pagination } from '../../../src';
import { Bloco } from '../Bloco';
import { useT } from '../../i18n/useT';

export function PaginaPaginacoes() {
  const { t } = useT();
  const [pagina, setPagina] = useState(3);
  const [tamanho, setTamanho] = useState(10);
  const [simples, setSimples] = useState(1);
  const [poucas, setPoucas] = useState(2);

  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.paginacao.titulo')} icon="chevrons-right" breadcrumb />

      <Bloco titulo={t('paginas.paginacao.secoes.completa')} descricao={t('paginas.paginacao.textos.totalPaginasEEscolha')}>
        <Pagination
          total={230}
          page={pagina}
          size={tamanho}
          optionsSize={[10, 25, 50]}
          onPageChange={setPagina}
          onSizeChange={(t) => {
            setTamanho(t);
            setPagina(1);
          }}
        />
      </Bloco>

      <Bloco titulo={t('paginas.paginacao.secoes.semEscolhaDeTamanho')} descricao={t('paginas.paginacao.textos.semAomudartamanhoSoA')}>
        <Pagination total={120} page={simples} size={10} onPageChange={setSimples} />
      </Bloco>

      <Bloco titulo={t('paginas.paginacao.secoes.poucasPaginas')}>
        <Pagination total={32} page={poucas} size={10} onPageChange={setPoucas} />
      </Bloco>

      <Bloco titulo={t('paginas.paginacao.secoes.embutida')} descricao={t('paginas.paginacao.textos.semBordaPropriaPara')}>
        <div style={{ border: 'var(--hairline) solid var(--border)', borderRadius: 'var(--r-card)' }}>
          <Pagination total={230} page={pagina} size={tamanho} onPageChange={setPagina} embedded />
        </div>
      </Bloco>
    </div>
  );
}
