import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="form"
      icon="file-pen"
      component="Form"
      others={['FormSection']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.form.texts.saveFormRevealsIssues'))}</li>
          <li>{rich(t('docs.form.texts.entityClienteModeTitle'))}</li>
          <li>{rich(t('docs.form.texts.pageMenuActivemenuShow'))}</li>
          <li>{rich(t('docs.form.texts.formsectionGridKlCol'))}</li>
        </ul>
      }
    >
      <Example id="form/Modal" title={t('docs.form.sections.modal')}>{t('docs.form.texts.clickSaveWithoutFilling')}</Example>
      <Example id="form/Sections" title={t('docs.form.sections.sectionsGrid')} />
    </ComponentPage>
  );
}
