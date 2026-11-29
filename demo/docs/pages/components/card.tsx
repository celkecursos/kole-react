import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="card"
      icon="layers"
      component="Card"
      importValue={['CardGroup']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.card.texts.cardgroupJoinsCardsInto'))}</li>
          <li>{rich(t('docs.card.texts.onclickWholeCardBecomes'))}</li>
          <li>{rich(t('docs.card.texts.colorPaintsBackgroundBorder'))}</li>
          <li>{rich(t('docs.card.texts.mediapositionPutsImageTop'))}</li>
        </ul>
      }
    >
      <Example id="card/Basic" title={t('docs.card.sections.titleMediaBorder')} />
      <Example id="card/Tools" title={t('docs.card.sections.collapseFullScreenClose')} />
      <Example id="card/Group" title={t('docs.card.sections.cardGroup')} />
    </ComponentPage>
  );
}
