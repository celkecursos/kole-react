import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="sources"
      icon="link"
      component="Sources"
      importValue={['type SourceItem']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.sources.texts.pairsMessageChatPass'))}</li>
          <li>{rich(t('docs.sources.texts.longExcerptTruncatedMostrar'))}</li>
        </ul>
      }
    >
      <Example id="sources/Basic" title={t('docs.sources.sections.basic')} />
    </ComponentPage>
  );
}
