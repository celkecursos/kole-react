import { useState } from 'react';
import { Badge, SearchInput, ContentCard, PillFilter, Newsletter, useToast } from '../../../../src';

export default function Example() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [themeValue, setTheme] = useState('todos');

  return (
    <div className="demo-pilha">
      <SearchInput value={search} onChange={setSearch} onSearch={(t) => toast.info('Pesquisar', t)} placeholder="Pesquisar no blog" />
      <PillFilter
        label="Tema"
        value={themeValue}
        onChange={setTheme}
        options={[
          { value: 'todos', label: 'Todos' },
          { value: 'vendas', label: 'Vendas' },
          { value: 'estoque', label: 'Estoque' },
        ]}
      />
      <div className="demo-grade-2">
        <ContentCard title="Como reduzir a ruptura de estoque" summary="Cinco passos simples para não perder venda." tags={<Badge label="Estoque" appearance="soft" />} href="#" />
        <ContentCard format="horizontal" title="Pix na loja física" summary="O que muda no caixa." href="#" />
      </div>
      <Newsletter onSubscribe={(email) => void toast.success('Inscrito', email)} description="Uma dica de gestão por semana." />
    </div>
  );
}
