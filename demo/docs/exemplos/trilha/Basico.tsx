import { Breadcrumb, type BreadcrumbItem } from '../../../../src';

const ITEMS: BreadcrumbItem[] = [
  { label: 'Início', route: '/', icon: 'house' },
  { label: 'Cadastros', route: '/cadastros' },
  { label: 'Clientes', route: '/clientes' },
  { label: 'Mercado Bom Preço' },
];

export default function Example() {
  return (
    <div className="demo-pilha-p">
      <Breadcrumb items={ITEMS} />
      <Breadcrumb items={ITEMS} separator="bar" icons="none" />
      <Breadcrumb items={ITEMS} separator="arrow" appearance="background" />
    </div>
  );
}
