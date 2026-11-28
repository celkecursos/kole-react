import { C } from '../../Codigo';
import { Exemplo } from '../../Exemplo';
import { PaginaComponente } from '../../PaginaDoc';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

export default function Pagina() {
  const { t } = useT();
  return (
    <PaginaComponente
      pagina="trilha"
      icone="chevrons-right"
      componente="Breadcrumb"
      importar={['type BreadcrumbItem']}
      notas={
        <ul className="doc-lista">
          <li>{rico(t('docs.trilha.textos.dentroDaEstruturaPrefira'))}<C>{'<PageHeader breadcrumb />'}</C>{t('docs.trilha.textos.queMontaOCaminho')}</li>
          <li>{rico(t('docs.trilha.textos.oUltimoItemE'))}</li>
          <li>{rico(t('docs.trilha.textos.aAparenciaPodeValer'))}</li>
        </ul>
      }
    >
      <Exemplo id="trilha/Basico" titulo={t('docs.trilha.secoes.separadoresEAparencias')} />
    </PaginaComponente>
  );
}
