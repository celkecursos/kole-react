import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="presetFields"
      icon="id-card"
      component="PhoneField"
      importValue={[
        'CpfField',
        'CnpjField',
        'CpfCnpjField',
        'CepField',
        'EmailField',
        'CurrencyField',
        'IntegerField',
        'DateField',
        'TimeField',
        'DateTimeField',
        'LicensePlateField',
        'RenavamField',
        'ChassisField',
        'CnhField',
        'ImeiField',
      ]}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.presetFields.texts.theyAllAcceptTextfield'))}</li>
          <li>{rich(t('docs.presetFields.texts.cpfCnpjCnhImei'))}</li>
          <li>{rich(t('docs.presetFields.texts.currencyfieldIntegerfieldWorkNumber'))}</li>
          <li>{rich(t('docs.presetFields.texts.formatsLiveFieldTypes'))}</li>
        </ul>
      }
    >
      <Example id="preset-fields/Documents" title={t('docs.presetFields.sections.documentsContact')}>{t('docs.presetFields.texts.cpfComesWrongCheck')}</Example>
      <Example id="preset-fields/Numbers" title={t('docs.presetFields.sections.currencyNumberDates')} />
      <Example id="preset-fields/Dates" title={t('docs.presetFields.sections.dates')}>{t('docs.presetFields.texts.datesFormats')}</Example>
      <Example id="preset-fields/Vehicles" title={t('docs.presetFields.sections.vehiclesDevices')} />
    </ComponentPage>
  );
}
