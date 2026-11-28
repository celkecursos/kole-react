import { useMemo, useState, type Key } from 'react';
import {
  RowAction,
  Button,
  PageHeader,
  SelectField,
  TextField,
  FilterBar,
  Table,
  useConfirm,
  useToast,
  type Sort,
} from '../../src';
import { OPCOES_PAGAMENTO, OPCOES_SITUACAO, PEDIDOS, SEVERIDADE, type Pedido } from './dados';
import { useT } from '../i18n/useT';
import { localeAtivo, numeroNoIdioma } from '../i18n/formatos';

const BRL = numeroNoIdioma({ style: 'currency', currency: 'BRL' });
const DATA = (iso: unknown) => new Date(`${iso}T00:00`).toLocaleDateString(localeAtivo());

interface Criterios {
  cliente: string;
  pagamento: string | null;
  situacao: string | null;
}
const VAZIO: Criterios = { cliente: '', pagamento: null, situacao: null };

export function PaginaListagem({ navegar }: { navegar: (r: string) => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [rascunho, setRascunho] = useState<Criterios>(VAZIO);
  const [aplicados, setAplicados] = useState<Criterios>(VAZIO);
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState(10);
  const [ordem, setOrdem] = useState<Sort | null>({ field: 'numero', direction: 'desc' });
  const [selecionados, setSelecionados] = useState<Key[]>([]);
  const [registros, setRegistros] = useState(PEDIDOS);

  const filtrados = useMemo(() => {
    let l = registros.filter(
      (c) =>
        (!aplicados.cliente || `${c.cliente} ${c.numero}`.toLowerCase().includes(aplicados.cliente.toLowerCase())) &&
        (!aplicados.pagamento || c.pagamento === aplicados.pagamento) &&
        (!aplicados.situacao || c.situacao === aplicados.situacao),
    );
    if (ordem) {
      const k = ordem.field as keyof Pedido;
      l = [...l].sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (ordem.direction === 'asc' ? 1 : -1));
    }
    return l;
  }, [registros, aplicados, ordem]);

  const paginaAtual = filtrados.slice((pagina - 1) * tamanho, pagina * tamanho);
  const alterado = JSON.stringify(rascunho) !== JSON.stringify(aplicados);

  const consultar = (c = rascunho) => {
    setAplicados(c);
    setRascunho(c);
    setPagina(1);
  };

  const chips = [
    aplicados.cliente && { field: t('paginas.pedidos.textos.cliente'), label: aplicados.cliente, onRemove: () => consultar({ ...aplicados, cliente: '' }) },
    aplicados.pagamento && { field: t('paginas.pedidos.textos.pagamento'), label: tc(aplicados.pagamento), onRemove: () => consultar({ ...aplicados, pagamento: null }) },
    aplicados.situacao && { field: t('paginas.pedidos.textos.situacao'), label: tc(aplicados.situacao), onRemove: () => consultar({ ...aplicados, situacao: null }) },
  ].filter(Boolean) as { field: string; label: string; onRemove: () => void }[];

  const excluir = async (c: Pedido) => {
    const ok = await confirmar.remove({ title: t('paginas.pedidos.textos.excluirPedido'), message: t('paginas.pedidos.textos.oPedidoNumeroCliente', { numero: c.numero, cliente: c.cliente }), acceptLabel: tc('Excluir') });
    if (!ok) return;
    setRegistros((l) => l.filter((x) => x.id !== c.id));
    toast.success(t('paginas.pedidos.textos.pedidoExcluido'), c.numero);
  };

  return (
    <div className="demo-pilha">
      <PageHeader
        title={t('paginas.pedidos.titulo')}
        breadcrumb
        icon="shopping-cart"
        actions={
          <>
            {selecionados.length > 0 && (
              <Button label={t('paginas.pedidos.textos.exportarN', { n: selecionados.length })} icon="download" severity="secondary" onClick={() => toast.info(t('paginas.pedidos.textos.exportacaoIniciada'))} />
            )}
            <Button label={t('paginas.pedidos.textos.novoPedido')} icon="plus" onClick={() => navegar('/pedidos/novo')} />
          </>
        }
      />

      <FilterBar
        onSearch={() => consultar()}
        onClear={() => consultar(VAZIO)}
        changed={alterado}
        applied={chips}
      >
        <TextField variant="inline" label={t('paginas.pedidos.textos.cliente')} placeholder={t('paginas.pedidos.textos.nomeOuNDo')} value={rascunho.cliente} onChange={(cliente) => setRascunho({ ...rascunho, cliente })} />
        <SelectField variant="inline" label={t('paginas.pedidos.textos.pagamento')} placeholder={t('paginas.pedidos.textos.todos')} options={OPCOES_PAGAMENTO.map((o) => ({ ...o, label: tc(o.label) }))} value={rascunho.pagamento} onChange={(pagamento) => setRascunho({ ...rascunho, pagamento })} clearButton />
        <SelectField variant="inline" label={t('paginas.pedidos.textos.situacao')} placeholder={t('paginas.pedidos.textos.todas')} options={OPCOES_SITUACAO.map((o) => ({ ...o, label: tc(o.label) }))} value={rascunho.situacao} onChange={(situacao) => setRascunho({ ...rascunho, situacao })} clearButton />
      </FilterBar>

      <Table<Pedido>
        label={t('paginas.pedidos.textos.pedidos')}
        rows={paginaAtual}
        selection="multiple"
        selected={selecionados}
        onSelectionChange={setSelecionados}
        sort={ordem}
        onSort={(campo) =>
          setOrdem((o) => (o?.field === campo ? { field: campo, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field: campo, direction: 'asc' }))
        }
        actions={(c) => (
          <>
            <RowAction icon="eye" label={t('paginas.pedidos.textos.visualizar')} severity="primary" onClick={() => toast.info(c.numero, c.cliente)} />
            <RowAction icon="pencil" label={t('paginas.pedidos.textos.editar')} severity="accent" onClick={() => navegar('/pedidos/novo')} />
            <RowAction icon="trash-2" label={t('paginas.pedidos.textos.excluir')} severity="danger" onClick={() => excluir(c)} />
          </>
        )}
        columns={[
          { field: 'numero', label: t('paginas.pedidos.textos.pedido'), sortable: true, featured: true, width: '9.5rem' },
          { field: 'cliente', label: t('paginas.pedidos.textos.cliente'), sortable: true },
          { field: 'uf', label: t('paginas.pedidos.textos.uf'), align: 'center' },
          { field: 'itens', label: t('paginas.pedidos.textos.itens'), sortable: true, align: 'right' },
          { field: 'total', label: t('paginas.pedidos.textos.total'), sortable: true, align: 'right', format: (v) => BRL.format(v as number) },
          { field: 'pagamento', label: t('paginas.pedidos.textos.pagamento'), format: (v) => tc(v as string) },
          { field: 'entrega', label: t('paginas.pedidos.textos.entrega'), sortable: true, format: DATA },
          { field: 'situacao', label: t('paginas.pedidos.textos.situacao'), format: (v) => tc(v as string), severity: (c) => SEVERIDADE[c.situacao] },
        ]}
        emptyDescription={t('paginas.pedidos.textos.ajusteOsFiltrosE')}
        emptyActions={<Button label={t('paginas.pedidos.textos.limparFiltros')} severity="secondary" onClick={() => consultar(VAZIO)} />}
        pagination={{
          total: filtrados.length,
          page: pagina,
          size: tamanho,
          onPageChange: setPagina,
          onSizeChange: (t) => {
            setTamanho(t);
            setPagina(1);
          },
        }}
      />
    </div>
  );
}
