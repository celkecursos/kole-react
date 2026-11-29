import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="chip"
      icon="tag"
      component="Chip"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.chip.texts.onremoveButtonAppearsAccessible'))}</li>
          <li>{rich(t('docs.chip.texts.filterbarAlreadyDrawsChips'))}</li>
        </ul>
      }
    >
      <Example id="chip/Basic" title={t('docs.chip.sections.removable')} />
    </ComponentPage>
  );
}
