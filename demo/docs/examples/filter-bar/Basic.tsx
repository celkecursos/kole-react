import { useState } from 'react';
import { SelectField, TextField, FilterBar, type AppliedFilter } from '../../../../src';

type Filter = { customer: string; status: string | null };
const EMPTY: Filter = { customer: '', status: null };
const STATUSES = [
  { value: 'aberto', label: 'Em aberto' },
  { value: 'pago', label: 'Pago' },
  { value: 'cancelado', label: 'Cancelado' },
];

export default function Example() {
  // draft = what's in the fields; applied = what the listing is using
  const [draft, setDraft] = useState<Filter>(EMPTY);
  const [applied, setApplied] = useState<Filter>(EMPTY);

  const search = (f: Filter = draft) => {
    setDraft(f);
    setApplied(f);
  };

  const chips: AppliedFilter[] = [];
  if (applied.customer)
    chips.push({ field: 'Cliente', label: applied.customer, onRemove: () => search({ ...applied, customer: '' }) });
  if (applied.status)
    chips.push({
      field: 'Situação',
      label: STATUSES.find((s) => s.value === applied.status)!.label,
      onRemove: () => search({ ...applied, status: null }),
    });

  return (
    <FilterBar
      onSearch={() => search()}
      onClear={() => search(EMPTY)}
      changed={JSON.stringify(draft) !== JSON.stringify(applied)}
      applied={chips}
    >
      <TextField
        variant="inline"
        label="Cliente"
        placeholder="Nome ou nº do pedido"
        value={draft.customer}
        onChange={(customer) => setDraft({ ...draft, customer })}
      />
      <SelectField
        variant="inline"
        label="Situação"
        placeholder="Todas"
        options={STATUSES}
        clearButton
        value={draft.status}
        onChange={(status) => setDraft({ ...draft, status })}
      />
    </FilterBar>
  );
}
