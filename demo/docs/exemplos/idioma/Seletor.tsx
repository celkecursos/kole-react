import { useState } from 'react';
import { PeriodNavigator, Pagination, LanguagePicker, Table, formatCurrency, periodOf, relativeTime, useLanguage } from '../../../../src';

export default function Exemplo() {
  // the language is PreferencesProvider's: switching here switches the whole page (and the topbar)
  const idioma = useLanguage();
  const [periodo, setPeriodo] = useState(() => periodOf('month'));
  const [pagina, setPagina] = useState(2);
  return (
    <div className="demo-pilha">
      <LanguagePicker />
      <div className="demo-util">
        <code>formatarMoeda(1234.5, {'{'} idioma {'}'})</code>
        <div className="demo-util-res">{formatCurrency(1234.5, { language: idioma })}</div>
        <code>tempoRelativo(ontem, agora, idioma)</code>
        <div className="demo-util-res">{relativeTime(new Date(Date.now() - 86_400_000 * 3), new Date(), idioma)}</div>
      </div>
      <PeriodNavigator value={periodo} onChange={setPeriodo} />
      <Pagination total={87} page={pagina} size={10} onPageChange={setPagina} />
      <Table columns={[{ field: 'nome', label: 'Nome' }]} rows={[]} />
    </div>
  );
}
