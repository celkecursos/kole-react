import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="choiceGroup"
      icon="list"
      component="ChoiceGroup"
      notes={
        <ul className="doc-list">
          <li>{t('docs.choiceGroup.texts.segmentedTwoFourShort')}</li>
          <li>{rich(t('docs.choiceGroup.texts.arrowsChangeOptionRadiogroup'))}</li>
          <li>{rich(t('docs.choiceGroup.texts.moreThanFiveOptions'))}</li>
        </ul>
      }
    >
      <Example id="choice-group/Basic" title={t('docs.choiceGroup.sections.segmentedRadio')} />
    </ComponentPage>
  );
}
