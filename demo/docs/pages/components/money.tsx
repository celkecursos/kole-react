import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="money"
      icon="banknote"
      component="Money"
      others={['AmountsProvider', 'HideAmountsButton']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.money.texts.alwaysStoreValuesPositive'))}</li>
          <li>{rich(t('docs.money.texts.everyMoneyInsideAmountsprovider'))}</li>
          <li>{rich(t('docs.money.texts.formatcurrencyUsesTypographicMinus'))}</li>
        </ul>
      }
    >
      <Example id="money/Basic" title={t('docs.money.sections.directionSizesHiding')} />
      <Example id="money/Currencies" title={t('docs.money.sections.currencies')} />
      <Example id="money/Format" title={t('docs.money.sections.formatters')} />
    </ComponentPage>
  );
}
