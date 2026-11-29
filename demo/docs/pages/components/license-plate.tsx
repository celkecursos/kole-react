import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="licensePlate"
      icon="truck"
      component="LicensePlate"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.licensePlate.texts.numberAlwaysComesOut'))}</li>
          <li>{rich(t('docs.licensePlate.texts.screenReaderAnnouncesPlaca'))}</li>
        </ul>
      }
    >
      <Example id="license-plate/Basic" title={t('docs.licensePlate.sections.basic')} />
    </ComponentPage>
  );
}
