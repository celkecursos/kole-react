import { useState } from 'react';
import { PeriodNavigator, Pagination, LanguagePicker, Table, formatCurrency, periodOf, relativeTime, useLanguage } from '../../../../src';

export default function Example() {
  // the language is PreferencesProvider's: switching here switches the whole page (and the topbar)
  const language = useLanguage();
  const [period, setPeriod] = useState(() => periodOf('month'));
  const [page, setPage] = useState(2);
  return (
    <div className="demo-pilha">
      <LanguagePicker />
      <div className="demo-util">
        <code>formatarMoeda(1234.5, {'{'} idioma {'}'})</code>
        <div className="demo-util-res">{formatCurrency(1234.5, { language })}</div>
        <code>tempoRelativo(ontem, agora, idioma)</code>
        <div className="demo-util-res">{relativeTime(new Date(Date.now() - 86_400_000 * 3), new Date(), language)}</div>
      </div>
      <PeriodNavigator value={period} onChange={setPeriod} />
      <Pagination total={87} page={page} size={10} onPageChange={setPage} />
      <Table columns={[{ field: 'nome', label: 'Nome' }]} rows={[]} />
    </div>
  );
}
