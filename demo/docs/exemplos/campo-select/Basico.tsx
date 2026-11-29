import { useState } from 'react';
import { SelectField, MultiSelectField, type Option } from '../../../../src';

const PAYMENTS: Option[] = [
  { value: 'pix', label: 'Pix' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'cartao', label: 'Cartão de crédito' },
  { value: 'dinheiro', label: 'Dinheiro', disabled: true },
];

const CATEGORIES: Option[] = ['Bebidas', 'Limpeza', 'Hortifrúti', 'Padaria', 'Açougue', 'Frios'].map((c) => ({
  value: c.toLowerCase(),
  label: c,
}));

export default function Example() {
  const [payment, setPayment] = useState<string | null>('pix');
  const [categories, setCategories] = useState<string[]>(['bebidas']);

  return (
    <div className="demo-grade-2">
      <SelectField label="Forma de pagamento" options={PAYMENTS} value={payment} onChange={setPayment} clearButton />
      <MultiSelectField
        label="Categorias"
        options={CATEGORIES}
        value={categories}
        onChange={setCategories}
        withSearch
        placeholder="Todas"
      />
    </div>
  );
}
