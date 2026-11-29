import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="badge"
      icon="tag"
      component="Badge"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.badge.texts.recordsStatusPaidCancelled'))}</li>
          <li>{rich(t('docs.badge.texts.countCornerAvatarIcon'))}</li>
          <li>{t('docs.badge.texts.colorAloneDoesntCommunicate')}</li>
        </ul>
      }
    >
      <Example id="badge/Colors" title={t('docs.badge.sections.colors')} />
      <Example id="badge/Appearances" title={t('docs.badge.sections.appearanceShapeSize')} />
      <Example id="badge/InTitle" title={t('docs.badge.sections.headingsButtons')}>{rich(t('docs.badge.texts.sizeInheritFollowsSurrounding'))}</Example>
    </ComponentPage>
  );
}
