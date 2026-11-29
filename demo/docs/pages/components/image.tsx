import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="image"
      icon="image"
      component="Image"
      others={['Figure']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.image.texts.altRequiredDescribeWhat'))}</li>
          <li>{rich(t('docs.image.texts.ratioReservesSpaceBefore'))}</li>
          <li>{rich(t('docs.image.texts.photosPeopleRecordsSeveral'))}</li>
        </ul>
      }
    >
      <Example id="image/Basic" title={t('docs.image.sections.variations')} />
    </ComponentPage>
  );
}
