import { useState } from 'react';
import { SelectField, MultiSelectField, type Option } from '../../../../src';

const PAGAMENTOS: Option[] = [
  { value: 'pix', label: 'Pix' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'cartao', label: 'Cartão de crédito' },
  { value: 'dinheiro', label: 'Dinheiro', disabled: true },
];

const CATEGORIAS: Option[] = ['Bebidas', 'Limpeza', 'Hortifrúti', 'Padaria', 'Açougue', 'Frios'].map((c) => ({
  value: c.toLowerCase(),
  label: c,
}));

export default function Exemplo() {
  const [pagamento, setPagamento] = useState<string | null>('pix');
  const [categorias, setCategorias] = useState<string[]>(['bebidas']);

  return (
    <div className="demo-grade-2">
      <SelectField label="Forma de pagamento" options={PAGAMENTOS} value={pagamento} onChange={setPagamento} clearButton />
      <MultiSelectField
        label="Categorias"
        options={CATEGORIAS}
        value={categorias}
        onChange={setCategorias}
        withSearch
        placeholder="Todas"
      />
    </div>
  );
}
