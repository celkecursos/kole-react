import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="emptyState"
      icon="inbox"
      component="EmptyState"
      notes={
        <ul className="doc-list">
          <li>{t('docs.emptyState.texts.sayWhatWouldHappen')}</li>
          <li>{rich(t('docs.emptyState.texts.tableCardlistAlreadyHave'))}</li>
        </ul>
      }
    >
      <Example id="empty-state/Basic" title={t('docs.emptyState.sections.withoutAction')} />
    </ComponentPage>
  );
}
