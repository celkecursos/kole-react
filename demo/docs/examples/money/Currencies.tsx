import { useState } from 'react';
import { CurrencyField, Money } from '../../../../src';

export default function Example() {
  const [real, setReal] = useState<number | null>(1250.9);
  const [dollar, setDollar] = useState<number | null>(320);
  const [euro, setEuro] = useState<number | null>(89.5);

  return (
    <div className="demo-stack">
      {/* typed from the right (cents first); the value is a number */}
      <div className="demo-grid">
        <CurrencyField label="Valor em real" value={real} onChange={setReal} />
        <CurrencyField label="Valor em dólar" currency="USD" value={dollar} onChange={setDollar} />
        <CurrencyField label="Valor em euro" currency="EUR" value={euro} onChange={setEuro} />
      </div>
      {/* the same amounts as income (green, +) and expense (red, −) */}
      <div className="demo-line">
        <Money value={real ?? 0} type="income" strong />
        <Money value={dollar ?? 0} currency="USD" type="income" strong />
        <Money value={euro ?? 0} currency="EUR" type="income" strong />
      </div>
      <div className="demo-line">
        <Money value={real ?? 0} type="expense" strong />
        <Money value={dollar ?? 0} currency="USD" type="expense" strong />
        <Money value={euro ?? 0} currency="EUR" type="expense" strong />
      </div>
    </div>
  );
}
