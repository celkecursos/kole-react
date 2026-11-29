import { Example } from '../../Example';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="spinner"
      icon="loader-circle"
      component="Spinner"
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.spinner.texts.labelAlwaysAnnouncedScreen'))}</li>
          <li>{rich(t('docs.spinner.texts.insideButtonUseButton'))}</li>
          <li>{rich(t('docs.spinner.texts.sizeAlsoAcceptsCss'))}</li>
        </ul>
      }
    >
      <Example id="spinner/Basic" title={t('docs.spinner.sections.shapesColorsSizes')} />
    </ComponentPage>
  );
}
