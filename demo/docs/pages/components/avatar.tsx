import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="avatar"
      icon="circle-user"
      component="Avatar"
      others={['WithBadge', 'AvatarGroup']}
      types={['AvatarPerson']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.avatar.texts.withoutPhotoIfImage'))}</li>
          <li>{rich(t('docs.avatar.texts.nameBecomesAlternativeText'))}</li>
          <li>{rich(t('docs.avatar.texts.withbadgeWorksAnyElement'))}</li>
          <li>{rich(t('docs.avatar.texts.avatargroupShowsUpMax'))}</li>
        </ul>
      }
    >
      <Example id="avatar/Basic" title={t('docs.avatar.sections.photoInitialsBadge')} />
      <Example id="avatar/Group" title={t('docs.avatar.sections.avatarGroup')} />
    </ComponentPage>
  );
}
