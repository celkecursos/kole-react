import { useState } from 'react';
import { SelectField, TextField, FilterBar, type AppliedFilter } from '../../../../src';

type Filtro = { cliente: string; situacao: string | null };
const VAZIO: Filtro = { cliente: '', situacao: null };
const SITUACOES = [
  { value: 'aberto', label: 'Em aberto' },
  { value: 'pago', label: 'Pago' },
  { value: 'cancelado', label: 'Cancelado' },
];

export default function Exemplo() {
  // rascunho = o que está nos campos; aplicado = o que a listagem está usando
  const [rascunho, setRascunho] = useState<Filtro>(VAZIO);
  const [aplicado, setAplicado] = useState<Filtro>(VAZIO);

  const consultar = (f: Filtro = rascunho) => {
    setRascunho(f);
    setAplicado(f);
  };

  const chips: AppliedFilter[] = [];
  if (aplicado.cliente)
    chips.push({ field: 'Cliente', label: aplicado.cliente, onRemove: () => consultar({ ...aplicado, cliente: '' }) });
  if (aplicado.situacao)
    chips.push({
      field: 'Situação',
      label: SITUACOES.find((s) => s.value === aplicado.situacao)!.label,
      onRemove: () => consultar({ ...aplicado, situacao: null }),
    });

  return (
    <FilterBar
      onSearch={() => consultar()}
      onClear={() => consultar(VAZIO)}
      changed={JSON.stringify(rascunho) !== JSON.stringify(aplicado)}
      applied={chips}
    >
      <TextField
        variant="inline"
        label="Cliente"
        placeholder="Nome ou nº do pedido"
        value={rascunho.cliente}
        onChange={(cliente) => setRascunho({ ...rascunho, cliente })}
      />
      <SelectField
        variant="inline"
        label="Situação"
        placeholder="Todas"
        options={SITUACOES}
        clearButton
        value={rascunho.situacao}
        onChange={(situacao) => setRascunho({ ...rascunho, situacao })}
      />
    </FilterBar>
  );
}
