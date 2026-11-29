import { CommandSearch, useToast, type SearchItem } from '../../../../src';

const PAGES: SearchItem[] = [
  { label: 'Pedidos', route: '/pedidos', icon: 'shopping-cart', breadcrumb: 'Vendas' },
  { label: 'Novo pedido', route: '/pedidos/novo', icon: 'circle-plus', breadcrumb: 'Vendas' },
  { label: 'Clientes', route: '/clientes', icon: 'users', breadcrumb: 'Cadastros' },
  { label: 'Categorias', route: '/categorias', icon: 'tags', breadcrumb: 'Cadastros' },
];

export default function Example() {
  const toast = useToast();

  return (
    // shortcut={false}: on this page Ctrl K already belongs to the top search
    <CommandSearch
      shortcut={false}
      placeholder="Buscar páginas…"
      menuItems={PAGES}
      onNavigate={(route) => toast.info('Ir para', route)}
      onSearch={(term) => toast.info('Buscar no servidor', term)}
    />
  );
}
