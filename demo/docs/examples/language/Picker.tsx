import { useState } from 'react';
import { PeriodNavigator, Pagination, LanguagePicker, Table, formatCurrency, periodOf, relativeTime, useLanguage } from '../../../../src';

export default function Example() {
  // the language is PreferencesProvider's: switching here switches the whole page (and the topbar)
  const language = useLanguage();
  const [period, setPeriod] = useState(() => periodOf('month'));
  const [page, setPage] = useState(2);
  return (
    <div className="demo-stack">
      <LanguagePicker />
      <div className="demo-util">
        <code>formatCurrency(1234.5, {'{'} language {'}'})</code>
        <div className="demo-util-result">{formatCurrency(1234.5, { language })}</div>
        <code>relativeTime(yesterday, now, language)</code>
        <div className="demo-util-result">{relativeTime(new Date(Date.now() - 86_400_000 * 3), new Date(), language)}</div>
      </div>
      <PeriodNavigator value={period} onChange={setPeriod} />
      <Pagination total={87} page={page} size={10} onPageChange={setPage} />
      <Table columns={[{ field: 'name', label: 'Nome' }]} rows={[]} />
    </div>
  );
}
