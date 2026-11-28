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
    // shortcut={false}: on this page Ctrl K already belongs to the top search
    <CommandSearch
      shortcut={false}
      placeholder="Buscar páginas…"
      menuItems={PAGINAS}
      onNavigate={(rota) => toast.info('Ir para', rota)}
      onSearch={(termo) => toast.info('Buscar no servidor', termo)}
    />
  );
}
