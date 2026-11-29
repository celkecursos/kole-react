import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="dropdownMenu"
      icon="chevron-down"
      component="DropdownMenu"
      types={['DropdownMenuItem']}
      importValue={['type DropdownMenuItem']}
      notes={
        <ul className="doc-list">
          <li>{t('docs.dropdownMenu.texts.opensClickEnterDown')}</li>
          <li>{rich(t('docs.dropdownMenu.texts.itemHrefBecomesLink'))}</li>
          <li>{rich(t('docs.dropdownMenu.texts.customTriggerAvatarCard'))}</li>
        </ul>
      }
    >
      <Example id="dropdown-menu/Basic" title={t('docs.dropdownMenu.sections.basic')} />
      <Example id="dropdown-menu/Split" title={t('docs.dropdownMenu.sections.splitButton')} />
    </ComponentPage>
  );
}
