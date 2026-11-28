import { C, Codigo } from '../../Codigo';
import { Exemplo } from '../../Exemplo';
import { PaginaGuia, Secao } from '../../PaginaDoc';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

const PROVEDOR = `import { AppShell, UiProvider } from '@celke/kole-react';

<UiProvider
  defaultLanguage={user.locale}             // 'pt-BR' | 'en' | 'es' (sem ele: en)
  onLanguageChange={(language) => api.salvarIdioma(language)}
>
  <AppShell languages={['pt-BR', 'en', 'es']} {/* sem a prop, o seletor não aparece */}>
    …
  </AppShell>
</UiProvider>`;

const I18NEXT = `import i18n from 'i18next';
import { UiProvider, type Language } from '@celke/kole-react';

// o kole troca os messages DELE; o sistema troca os seus pelo i18next
const sincronizar = (language: Language) => {
  i18n.changeLanguage(language);          // chamado ao montar e a cada troca
};

<UiProvider onLanguageChange={sincronizar}>…</UiProvider>`;

const LARAVEL = `// routes/web.php — grava a escolha do usuário
Route::put('/preferencias/idioma', function (Request $request) {
    $request->validate(['idioma' => 'in:pt-BR,en,es']);
    $request->user()->update(['locale' => $request->idioma]);
    return response()->noContent();
})->middleware('auth');

// app/Http/Middleware/HandleInertiaRequests.php — devolve no carregamento
'locale' => fn () => $request->user()?->locale ?? 'pt-BR',`;

const LARAVEL_REACT = `const { locale } = usePage().props;

<UiProvider
  defaultLanguage={locale}
  onLanguageChange={(language) => language !== locale && axios.put('/preferencias/language', { language })}
>`;

const TEXTOS = `<UiProvider
  messages={{
    // troca um text da biblioteca
    'pt-BR': { table: { label: 'List from rows' } },
    // acrescenta um language (o que faltar sai em inglês)
    fr: { language: { name: 'Français', seletor: 'Langue', atual: 'Langue : {name}' }, common: { close: 'Fermer' } },
  }}
>
  <AppShell languages={['pt-BR', 'en', 'es', 'fr']}>…</AppShell>
</UiProvider>`;

const SCRIPT = `// no <head> (SSR) — define <html lang> antes da primeira pintura
<script dangerouslySetInnerHTML={{ __html: initialThemeScript({ defaultLanguage: user.locale }) }} />`;

export default function DocIdioma() {
  const { t } = useT();
  return (
    <PaginaGuia
      pagina="idioma"
      icone="globe"
    >
      <Secao id="ligar" titulo={t('docs.idioma.secoes.ligar')}>
        <p className="doc-p">{rico(t('docs.idioma.textos.oIdiomaFicaNo'))}</p>
        <Codigo codigo={PROVEDOR} />
        <Exemplo id="idioma/Seletor" titulo={t('docs.idioma.secoes.trocarOIdiomaA')} />
      </Secao>

      <Secao id="o-que-muda" titulo={t('docs.idioma.secoes.oQueMuda')}>
        <ul className="doc-lista">
          <li>{rico(t('docs.idioma.textos.mudamOsTextosDa'))}</li>
          <li>{rico(t('docs.idioma.textos.aMoedaNaoMuda'))}</li>
          <li>{t('docs.idioma.textos.regrasBrasileirasFicamComo')}</li>
          <li>{rico(t('docs.idioma.textos.osTextosDoSistema'))}</li>
          <li>{rico(t('docs.idioma.textos.utilitariosAceitamOIdioma'))}</li>
        </ul>
      </Secao>

      <Secao id="sincronizar" titulo={t('docs.idioma.secoes.sincronizar')}>
        <p className="doc-p">{rico(t('docs.idioma.textos.aomudaridiomaEChamadoAo'))}</p>
        <Codigo codigo={I18NEXT} />
        <p className="doc-p">{rico(t('docs.idioma.textos.comLaravelGuardeA'))}</p>
        <Codigo linguagem="php" codigo={LARAVEL} />
        <Codigo codigo={LARAVEL_REACT} />
      </Secao>

      <Secao id="textos" titulo={t('docs.idioma.secoes.textos')}>
        <p className="doc-p">{rico(t('docs.idioma.textos.osDicionariosSaoExportados'))}</p>
        <Codigo codigo={TEXTOS} />
      </Secao>

      <Secao id="sem-piscar" titulo={t('docs.idioma.secoes.semPiscar')}>
        <p className="doc-p">{rico(t('docs.idioma.textos.oScripttemainicialTambemDefine'))}<C>&lt;html&gt;</C>{rico(t('docs.idioma.textos.antesDaPrimeiraPintura'))}</p>
        <Codigo codigo={SCRIPT} />
      </Secao>
    </PaginaGuia>
  );
}
