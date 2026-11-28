import { useMemo, useState, type Key } from 'react';
import { Table, readField, type Column, type Sort } from '../../../../src';
import { PEDIDOS, type Pedido } from './dados';

const COLUNAS: Column<Pedido>[] = [
  { field: 'numero', label: 'Pedido', featured: true, sortable: true },
  { field: 'cliente', label: 'Cliente', sortable: true },
  { field: 'total', label: 'Total', align: 'right', sortable: true, format: (v) => (v as number).toFixed(2) },
];

export default function Exemplo() {
  const [ordenacao, setOrdenacao] = useState<Sort | null>({ field: 'numero', direction: 'asc' });
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState(5);
  const [selecionados, setSelecionados] = useState<Key[]>([]);

  // in the app, sorting and paging usually happen on the server: here it's in the browser
  const ordenados = useMemo(() => {
    if (!ordenacao) return PEDIDOS;
    const fator = ordenacao.direction === 'asc' ? 1 : -1;
    return [...PEDIDOS].sort((a, b) => {
      const va = readField(a, ordenacao.field) as string | number;
      const vb = readField(b, ordenacao.field) as string | number;
      return va < vb ? -fator : va > vb ? fator : 0;
    });
  }, [ordenacao]);

  // clicking the header toggles asc → desc
  const ordenar = (campo: string) =>
    setOrdenacao((o) => ({ field: campo, direction: o?.field === campo && o.direction === 'asc' ? 'desc' : 'asc' }));

  return (
    <Table
      label="Pedidos"
      columns={COLUNAS}
      rows={ordenados.slice((pagina - 1) * tamanho, pagina * tamanho)}
      sort={ordenacao}
      onSort={ordenar}
      selection="multiple"
      selected={selecionados}
      onSelectionChange={setSelecionados}
      pagination={{
        total: PEDIDOS.length,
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
  );
}
