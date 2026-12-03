import { C, Code } from '../../Code';
import { Example } from '../../Example';
import { GuidePage, Section } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

const PROVIDER = `import { AppShell, UiProvider } from '@celke/kole-react';

<UiProvider
  defaultLanguage={user.locale}             // 'pt-BR' | 'en' | 'es' (without it: en)
  onLanguageChange={(language) => api.salvarIdioma(language)}
>
  <AppShell languages={['pt-BR', 'en', 'es']} {/* without the prop, the picker doesn't show */}>
    …
  </AppShell>
</UiProvider>`;

const I18NEXT = `import i18n from 'i18next';
import { UiProvider, type Language } from '@celke/kole-react';

// kole switches ITS messages; the system switches its own through i18next
const sincronizar = (language: Language) => {
  i18n.changeLanguage(language);          // chamado ao montar e a cada troca
};

<UiProvider onLanguageChange={sincronizar}>…</UiProvider>`;

const LARAVEL = `// routes/web.php — saves the user's choice
Route::put('/preferencias/idioma', function (Request $request) {
    $request->validate(['idioma' => 'in:pt-BR,en,es']);
    $request->user()->update(['locale' => $request->idioma]);
    return response()->noContent();
})->middleware('auth');

// app/Http/Middleware/HandleInertiaRequests.php — hands it back on load
'locale' => fn () => $request->user()?->locale ?? 'pt-BR',`;

const LARAVEL_REACT = `const { locale } = usePage().props;

<UiProvider
  defaultLanguage={locale}
  onLanguageChange={(language) => language !== locale && axios.put('/preferencias/language', { language })}
>`;

const TEXTS = `<UiProvider
  messages={{
    // changes a library text
    'pt-BR': { table: { label: 'List from rows' } },
    // adds a language (whatever is missing comes out in English)
    fr: { language: { name: 'Français', picker: 'Langue', current: 'Langue : {name}' }, common: { close: 'Fermer' } },
  }}
>
  <AppShell languages={['pt-BR', 'en', 'es', 'fr']}>…</AppShell>
</UiProvider>`;

const SCRIPT = `// in the <head> (SSR) — sets <html lang> before the first paint
<script dangerouslySetInnerHTML={{ __html: initialThemeScript({ defaultLanguage: user.locale }) }} />`;

export default function LanguageDoc() {
  const { t } = useT();
  return (
    <GuidePage
      page="language"
      icon="globe"
    >
      <Section id="enable" title={t('docs.language.sections.turnSelector')}>
        <p className="doc-p">{rich(t('docs.language.texts.languageLivesPreferencesproviderUiprovider'))}</p>
        <Code code={PROVIDER} />
        <Example id="language/Picker" title={t('docs.language.sections.changeLanguageWholePage')} />
      </Section>

      <Section id="what-changes" title={t('docs.language.sections.whatChangesWhatDoesnt')}>
        <ul className="doc-list">
          <li>{rich(t('docs.language.texts.librarysTextsDateNumber'))}</li>
          <li>{rich(t('docs.language.texts.currencyDoesntChangeLanguage'))}</li>
          <li>{t('docs.language.texts.brazilianRulesStayThey')}</li>
          <li>{rich(t('docs.language.texts.systemsTextsArentTranslated'))}</li>
          <li>{rich(t('docs.language.texts.utilitiesAcceptLanguageOptional'))}</li>
        </ul>
      </Section>

      <Section id="sync" title={t('docs.language.sections.syncSystem')}>
        <p className="doc-p">{rich(t('docs.language.texts.onlanguagechangeCalledMountEvery'))}</p>
        <Code code={I18NEXT} />
        <p className="doc-p">{rich(t('docs.language.texts.laravelStoreChoiceUsers'))}</p>
        <Code language="php" code={LARAVEL} />
        <Code code={LARAVEL_REACT} />
      </Section>

      <Section id="texts" title={t('docs.language.sections.changeTextsAddLanguage')}>
        <p className="doc-p">{rich(t('docs.language.texts.dictionariesExportedMessagesptbrMessagesen'))}</p>
        <Code code={TEXTS} />
      </Section>

      <Section id="no-flash" title={t('docs.language.sections.noFlashLoad')}>
        <p className="doc-p">{rich(t('docs.language.texts.initialthemescriptAlsoSetsLang'))}<C>&lt;html&gt;</C>{rich(t('docs.language.texts.beforeFirstPaintOnly'))}</p>
        <Code code={SCRIPT} />
      </Section>
    </GuidePage>
  );
}
