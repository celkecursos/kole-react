import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="charts"
      icon="chart-line"
      component="LineChart"
      others={['BarChart', 'ComboChart', 'ScatterChart', 'DonutChart', 'Heatmap', 'Sparkline']}
      types={['ChartSeries', 'ChartXAxis', 'ChartAxis']}
      importValue={['type ChartDatum', 'type HeatmapCell']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.charts.texts.dataListObjectsXaxis'))}</li>
          <li>{rich(t('docs.charts.texts.titleDescriptionBecomeCharts'))}</li>
          <li>{rich(t('docs.charts.texts.donutchartShowsEachParts'))}</li>
          <li>{rich(t('docs.charts.texts.combochartLineAxisEsquerdo'))}</li>
          <li>{rich(t('docs.charts.texts.nullValueMissingData'))}</li>
          <li>{rich(t('docs.charts.texts.colorsComeTokensChart'))}</li>
        </ul>
      }
    >
      <Example id="charts/Line" title={t('docs.charts.sections.lineAreaTarget')} />
      <Example id="charts/Bars" title={t('docs.charts.sections.bars')} />
      <Example id="charts/Combined" title={t('docs.charts.sections.barsLineTwoAxes')} />
      <Example id="charts/Donut" title={t('docs.charts.sections.donutShareCategory')} />
      <Example id="charts/Heatmap" title={t('docs.charts.sections.heatMap')} />
    </ComponentPage>
  );
}
