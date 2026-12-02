import { Fragment } from 'react';
import { splitInstallments, formatCurrency, formatPercent, sumCurrency, percentChange } from '../../../../src';

// inside the component: the utilities use the provider's language, which only exists while rendering
const rows = (): [string, string][] => [
  ["formatCurrency(1234.5)", formatCurrency(1234.5)],
  ["formatCurrency(-80)", formatCurrency(-80)],
  ["formatCurrency(10, { sign: true })", formatCurrency(10, { sign: true })],
  ["formatCurrency(12400, { compact: true })", formatCurrency(12400, { compact: true })],
  ["formatCurrency(99.9, { currency: 'USD' })", formatCurrency(99.9, { currency: 'USD' })],
  ["formatPercent(12.5, { sign: true })", formatPercent(12.5, { sign: true })],
  ["percentChange(12, 10)", String(percentChange(12, 10))],
  ["splitInstallments(100, 3)", splitInstallments(100, 3).join(' · ')],
  ["sumCurrency([0.1, 0.2])", String(sumCurrency([0.1, 0.2]))],
];

export default function Example() {
  return (
    <div className="demo-util">
      {rows().map(([code, res]) => (
        <Fragment key={code}>
          <code>{code}</code>
          <div className="demo-util-result">{res}</div>
        </Fragment>
      ))}
    </div>
  );
}
