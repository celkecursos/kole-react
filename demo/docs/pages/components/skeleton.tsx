import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="skeleton"
      icon="square"
      component="Skeleton"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.skeleton.texts.decorativeAriaHiddenAnnounce'))}</li>
          <li>{t('docs.skeleton.texts.makeSkeletonSizeReal')}</li>
          <li>{rich(t('docs.skeleton.texts.tableCardlistAlreadyShow'))}</li>
        </ul>
      }
    >
      <Example id="skeleton/Basic" title={t('docs.skeleton.sections.cardLoading')} />
    </ComponentPage>
  );
}
