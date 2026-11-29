import { C } from '../../Code';
import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="quote"
      icon="message-square"
      component="Quote"
      notes={
        <ul className="doc-list">
          <li>{t('docs.quote.texts.uses')}<C>{'<blockquote>'}</C> e <C>{'<cite>'}</C>{t('docs.quote.texts.screenReaderAnnouncesQuote')}</li>
          <li>{rich(t('docs.quote.texts.customerTestimonialPublicWebsite'))}</li>
        </ul>
      }
    >
      <Example id="quote/Basic" title={t('docs.quote.sections.simpleCard')} />
    </ComponentPage>
  );
}
