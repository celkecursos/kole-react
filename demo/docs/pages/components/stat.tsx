import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="stat"
      icon="chart-column"
      component="Stat"
      importValue={['StatGroup']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.stat.texts.putIndicatorsInsideStatgroup'))}</li>
          <li>{rich(t('docs.stat.texts.changePercentagePointsColor'))}</li>
          <li>{rich(t('docs.stat.texts.hrefOnclickWholeCard'))}</li>
          <li>{rich(t('docs.stat.texts.trendDrawsSparklineCan'))}</li>
        </ul>
      }
    >
      <Example id="stat/Basic" title={t('docs.stat.sections.indicatorsDashboard')} />
    </ComponentPage>
  );
}
