import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="progress"
      icon="chart-column"
      component="Progress"
      importValue={['type ProgressSegment']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.progress.texts.alwaysPassLabelBars'))}</li>
          <li>{rich(t('docs.progress.texts.formatChangesValueText'))}</li>
          <li>{rich(t('docs.progress.texts.withoutKnowingHowMuch'))}</li>
        </ul>
      }
    >
      <Example id="progress/Basic" title={t('docs.progress.sections.variations')} />
    </ComponentPage>
  );
}
