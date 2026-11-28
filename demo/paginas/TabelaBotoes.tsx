import { useMemo, useState } from 'react';
import {
  Button,
  PageHeader,
  Details,
  Dialog,
  Status,
  Table,
  useConfirm,
  useToast,
  fieldValue,
  type Sort,
} from '../../src';
import { TABELA_CATEGORIAS, type Categoria } from './dados';
import { useT } from '../i18n/useT';

/** Table template with BUTTONS (text + icon) in the actions, instead of icons only. */
export function PaginaTabelaBotoes() {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [registros, setRegistros] = useState(TABELA_CATEGORIAS);
  const [ordem, setOrdem] = useState<Sort | null>({ field: 'nome', direction: 'asc' });
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState(5);
  const [vendo, setVendo] = useState<Categoria | null>(null);

  const ordenados = useMemo(() => {
    if (!ordem) return registros;
    return [...registros].sort((a, b) => {
      const va = fieldValue(a, ordem.field);
      const vb = fieldValue(b, ordem.field);
      const r = typeof va === 'string' ? va.localeCompare(String(vb), 'pt-BR') : Number(va) - Number(vb);
      return ordem.direction === 'asc' ? r : -r;
    });
  }, [registros, ordem]);

  const apagar = async (c: Categoria) => {
    const ok = await confirmar.remove({ title: t('paginas.tabelaBotoes.textos.apagarCategoria'), message: t('paginas.tabelaBotoes.textos.nomeSeraApagadaDefinitivamente', { nome: c.nome }), acceptLabel: tc('Apagar') });
    if (!ok) return;
    setRegistros((l) => l.filter((x) => x.id !== c.id));
    toast.success(t('paginas.tabelaBotoes.textos.categoriaApagada'), tc(c.nome));
  };

  return (
    <div className="demo-pilha">
      <PageHeader
        title={t('paginas.tabelaBotoes.titulo')}
        icon="table"
        breadcrumb
        actions={<Button label={t('paginas.tabelaBotoes.textos.novaCategoria')} icon="plus" onClick={() => toast.info(t('paginas.tabelaBotoes.textos.novaCategoria'))} />}
      />

      <Table<Categoria>
        label={t('paginas.tabelaBotoes.textos.categorias')}
        rows={ordenados.slice((pagina - 1) * tamanho, pagina * tamanho)}
        sort={ordem}
        onSort={(campo) =>
          setOrdem((o) => (o?.field === campo ? { field: campo, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field: campo, direction: 'asc' }))
        }
        actions={(c) => (
          <>
            <Button label={t('paginas.tabelaBotoes.textos.visualizar')} icon="eye" appearance="soft" size="small" format="rectangle" onClick={() => setVendo(c)} />
            <Button
              label={t('paginas.tabelaBotoes.textos.editar')}
              icon="pencil"
              severity="accent"
              appearance="soft"
              size="small"
              format="rectangle"
              onClick={() => toast.info(t('paginas.tabelaBotoes.textos.editar'), tc(c.nome))}
            />
            <Button label={t('paginas.tabelaBotoes.textos.apagar')} icon="trash-2" severity="danger" appearance="soft" size="small" format="rectangle" onClick={() => apagar(c)} />
          </>
        )}
        columns={[
          { field: 'codigo', label: t('paginas.tabelaBotoes.textos.codigo'), sortable: true, width: '6rem' },
          { field: 'nome', label: t('paginas.tabelaBotoes.textos.categoria'), sortable: true, featured: true, format: (v) => tc(v as string) },
          { field: 'descricao', label: t('paginas.tabelaBotoes.textos.descricao'), format: (v) => tc(v as string) },
          { field: 'produtos', label: t('paginas.tabelaBotoes.textos.produtos'), sortable: true, align: 'right' },
          { field: 'ativa', label: t('paginas.tabelaBotoes.textos.situacao'), format: (v) => (v ? tc('Ativa') : tc('Inativa')), severity: (c) => (c.ativa ? 'success' : 'neutral') },
        ]}
        emptyTitle={t('paginas.tabelaBotoes.textos.nenhumaCategoria')}
        emptyActions={<Button label={t('paginas.tabelaBotoes.textos.restaurarCategorias')} severity="secondary" onClick={() => setRegistros(TABELA_CATEGORIAS)} />}
        pagination={{
          total: ordenados.length,
          page: pagina,
          size: tamanho,
          optionsSize: [5, 10, 20],
          onPageChange: setPagina,
          onSizeChange: (t) => {
            setTamanho(t);
            setPagina(1);
          },
        }}
      />

      <Dialog
        open={!!vendo}
        onClose={() => setVendo(null)}
        title={t('paginas.tabelaBotoes.textos.visualizarCategoria')}
        icon="tags"
        size="small"
        footer={
          <>
            <Button label={t('paginas.tabelaBotoes.textos.fechar')} severity="secondary" onClick={() => setVendo(null)} />
            <Button
              label={t('paginas.tabelaBotoes.textos.editar')}
              icon="pencil"
              severity="accent"
              onClick={() => {
                toast.info(t('paginas.tabelaBotoes.textos.editar'), tc(vendo?.nome));
                setVendo(null);
              }}
            />
          </>
        }
      >
        {vendo && (
          <div className="demo-grade">
            <Details label={t('paginas.tabelaBotoes.textos.codigo')} value={vendo.codigo} />
            <Details label={t('paginas.tabelaBotoes.textos.categoria')} value={vendo.nome} />
            <Details label={t('paginas.tabelaBotoes.textos.produtos')} value={vendo.produtos} />
            <Details label={t('paginas.tabelaBotoes.textos.situacao')}>
              <Status label={vendo.ativa ? t('paginas.tabelaBotoes.textos.ativa') : t('paginas.tabelaBotoes.textos.inativa')} severity={vendo.ativa ? 'success' : 'neutral'} />
            </Details>
            <Details label={t('paginas.tabelaBotoes.textos.descricao')} value={vendo.descricao} />
          </div>
        )}
      </Dialog>
    </div>
  );
}
