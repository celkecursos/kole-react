import { useState } from 'react';
import { SearchField } from '../../../../src';

interface Customer {
  id: number;
  name: string;
  city: string;
}

const CUSTOMERS: Customer[] = [
  { id: 1, name: 'Mercado Bom Preço', city: 'Curitiba' },
  { id: 2, name: 'Padaria Pão Quente', city: 'Londrina' },
  { id: 3, name: 'Mercearia do Bairro', city: 'Maringá' },
  { id: 4, name: 'Supermercado Central', city: 'Cascavel' },
];

// in the app, the API call goes here: fetch(`/api/clientes?busca=${termo}`)
const searchCustomers = (term: string) =>
  new Promise<Customer[]>((ok) =>
    setTimeout(() => ok(CUSTOMERS.filter((c) => c.name.toLowerCase().includes(term.toLowerCase()))), 400),
  );

export default function Example() {
  const [customer, setCustomer] = useState<Customer | null>(null);

  return (
    <div className="demo-grid-2">
      <SearchField<Customer>
        label="Cliente"
        placeholder="Digite o nome"
        search={searchCustomers}
        toLabel={(c) => c.name}
        toDetail={(c) => c.city}
        value={customer}
        onChange={setCustomer}
      />
      <code className="demo-util-result">valor: {customer ? JSON.stringify(customer) : 'null'}</code>
    </div>
  );
}
