import { Sources, type SourceItem } from '../../../../src';

const SOURCES: SourceItem[] = [
  {
    id: '1',
    title: 'Política de trocas e devoluções',
    detail: 'Atualizada em 03/2026',
    excerpt: 'O cliente tem até 7 dias corridos após o recebimento para pedir a troca, com a nota fiscal.',
    href: '#',
  },
  { id: '2', title: 'Manual de entregas', detail: 'Seção 4.2', excerpt: 'Pedidos pagos até as 14h saem no mesmo dia.' },
];

export default function Example() {
  return <Sources items={SOURCES} defaultOpen />;
}
