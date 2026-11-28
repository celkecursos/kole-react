import { CommandSearch, useToast, type SearchItem } from '../../../../src';

const PAGINAS: SearchItem[] = [
  { label: 'Pedidos', route: '/pedidos', icon: 'shopping-cart', breadcrumb: 'Vendas' },
  { label: 'Novo pedido', route: '/pedidos/novo', icon: 'circle-plus', breadcrumb: 'Vendas' },
  { label: 'Clientes', route: '/clientes', icon: 'users', breadcrumb: 'Cadastros' },
  { label: 'Categorias', route: '/categorias', icon: 'tags', breadcrumb: 'Cadastros' },
];

export default function Exemplo() {
  const toast = useToast();

  return (
    // atalho={false}: nesta página o Ctrl K já é da busca do topo
    <CommandSearch
      shortcut={false}
      placeholder="Buscar páginas…"
      menuItems={PAGINAS}
      onNavigate={(rota) => toast.info('Ir para', rota)}
      onSearch={(termo) => toast.info('Buscar no servidor', termo)}
    />
  );
}
