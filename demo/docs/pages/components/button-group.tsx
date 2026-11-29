import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="buttonGroup"
      icon="layout-grid"
      component="ButtonGroup"
      others={['ButtonToolbar']}
      importValue={['ToggleGroup']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.buttonGroup.texts.alwaysPassLabelBecomes'))}</li>
          <li>{rich(t('docs.buttonGroup.texts.togglegroupTakesOptionsValue'))}</li>
          <li>{rich(t('docs.buttonGroup.texts.pickOptionFormChoicegroup'))}</li>
        </ul>
      }
    >
      <Example id="button-group/Group" title={t('docs.buttonGroup.sections.group')}>{rich(t('docs.buttonGroup.texts.buttonsInsideInheritSeverity'))}</Example>
      <Example id="button-group/Toggle" title={t('docs.buttonGroup.sections.toggle')} />
      <Example id="button-group/Bar" title={t('docs.buttonGroup.sections.buttonBar')} />
    </ComponentPage>
  );
}
