import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="permissionMatrix"
      icon="shield-check"
      component="PermissionMatrix"
      importValue={['type PermissionRole', 'type PermissionGroup', 'type PermissionValue']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.permissionMatrix.texts.groupRowChecksAll'))}</li>
          <li>{rich(t('docs.permissionMatrix.texts.lockedRole'))}</li>
          <li>{rich(t('docs.permissionMatrix.texts.onChangeDiff'))}</li>
        </ul>
      }
    >
      <Example id="permission-matrix/Basic" title={t('docs.permissionMatrix.sections.basic')} />
    </ComponentPage>
  );
}
