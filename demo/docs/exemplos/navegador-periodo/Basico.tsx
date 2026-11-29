import { useState } from 'react';
import { PeriodNavigator, inPeriod, periodOf, periodLabel } from '../../../../src';

const SALES = ['2026-09-12', '2026-10-03', '2026-10-28', '2026-11-05', '2026-11-13'];

export default function Example() {
  // starts at the current month
  const [period, setPeriod] = useState(() => periodOf('month'));
  const inRange = SALES.filter((d) => inPeriod(d, period)).length;
  return (
    <div className="demo-pilha">
      <PeriodNavigator value={period} onChange={setPeriod} />
      <small>
        {period.from} a {period.until} · {inRange} de {SALES.length} vendas em {periodLabel(period)}
      </small>
    </div>
  );
}
