import { Breadcrumb, type BreadcrumbItem } from '../../../../src';

const ITENS: BreadcrumbItem[] = [
  { label: 'Início', route: '/', icon: 'house' },
  { label: 'Cadastros', route: '/cadastros' },
  { label: 'Clientes', route: '/clientes' },
  { label: 'Mercado Bom Preço' },
];

export default function Exemplo() {
  return (
    <div className="demo-pilha-p">
      <Breadcrumb items={ITENS} />
      <Breadcrumb items={ITENS} separator="bar" icons="none" />
      <Breadcrumb items={ITENS} separator="arrow" appearance="background" />
    </div>
  );
}
