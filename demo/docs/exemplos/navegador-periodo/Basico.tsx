import { useState } from 'react';
import { PeriodNavigator, inPeriod, periodOf, periodLabel } from '../../../../src';

const VENDAS = ['2026-09-12', '2026-10-03', '2026-10-28', '2026-11-05', '2026-11-13'];

export default function Exemplo() {
  // starts at the current month
  const [periodo, setPeriodo] = useState(() => periodOf('month'));
  const noIntervalo = VENDAS.filter((d) => inPeriod(d, periodo)).length;
  return (
    <div className="demo-pilha">
      <PeriodNavigator value={periodo} onChange={setPeriodo} />
      <small>
        {periodo.from} a {periodo.until} · {noIntervalo} de {VENDAS.length} vendas em {periodLabel(periodo)}
      </small>
    </div>
  );
}
