import { Fragment } from 'react';
import { splitInstallments, formatCurrency, formatPercent, sumCurrency, percentChange } from '../../../../src';

// inside the component: the utilities use the provider's language, which only exists while rendering
const linhas = (): [string, string][] => [
  ["formatarMoeda(1234.5)", formatCurrency(1234.5)],
  ["formatarMoeda(-80)", formatCurrency(-80)],
  ["formatarMoeda(10, { sinal: true })", formatCurrency(10, { sign: true })],
  ["formatarMoeda(12400, { compacto: true })", formatCurrency(12400, { compact: true })],
  ["formatarMoeda(99.9, { moeda: 'USD' })", formatCurrency(99.9, { currency: 'USD' })],
  ["formatarPercentual(12.5, { sinal: true })", formatPercent(12.5, { sign: true })],
  ["variacaoPercentual(12, 10)", String(percentChange(12, 10))],
  ["dividirEmParcelas(100, 3)", splitInstallments(100, 3).join(' · ')],
  ["somarMoeda([0.1, 0.2])", String(sumCurrency([0.1, 0.2]))],
];

export default function Exemplo() {
  return (
    <div className="demo-util">
      {linhas().map(([codigo, res]) => (
        <Fragment key={codigo}>
          <code>{codigo}</code>
          <div className="demo-util-res">{res}</div>
        </Fragment>
      ))}
    </div>
  );
}
