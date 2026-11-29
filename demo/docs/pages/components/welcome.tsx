import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="welcome"
      icon="house"
      component="Welcome"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.welcome.texts.greetingUsesFirstLast'))}</li>
          <li>{rich(t('docs.welcome.texts.lastaccessHelpsPersonNotice'))}</li>
        </ul>
      }
    >
      <Example id="welcome/Basic" title={t('docs.welcome.sections.basic')} />
    </ComponentPage>
  );
}
