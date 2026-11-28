import { useLanguage, useMessages } from '../../i18n/context';
import { BUILTIN_LANGUAGES, interpolate, type Language } from '../../i18n/languages';
import { getMessages } from '../../i18n/messages';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import { DropdownMenu, type MenuAlign } from '../DropdownMenu/DropdownMenu';
import { useOptionalPreferences } from '../Preferences/Preferences';
import { Flag } from './Flag';
import './LanguagePicker.css';

export interface LanguagePickerProps {
  /** Languages offered, in menu order. Default: pt-BR, English and Spanish. */
  languages?: readonly Language[];
  /** Current language. Default: the one from `PreferencesProvider`. */
  value?: Language;
  /** Default: changes the language of `PreferencesProvider` (which notifies the system in `onLanguageChange`). */
  onChange?: (idioma: Language) => void;
  /**
   * `icon` = just the flag, in a round button (top of `AppShell`) · `button` = flag and language name (login
   * screen, preferences).
   */
  appearance?: 'icon' | 'button';
  align?: MenuAlign;
  className?: string;
}

/**
 * Switches the language of the library's texts. Each language shows with its name in
 * that language ("Português", "English", "Español") and the flag; the current one
 * is marked.
 */
export function LanguagePicker({ languages: idiomas = BUILTIN_LANGUAGES, value: valor, onChange: aoMudar, appearance: aparencia = 'button', align: alinhamento = 'end', className }: LanguagePickerProps) {
  const t = useMessages();
  const doContexto = useLanguage();
  const prefs = useOptionalPreferences();
  const atual = valor ?? doContexto;
  const mudar = aoMudar ?? prefs?.setLanguage;
  const nome = (i: Language) => getMessages(i).idioma.nome;
  const rotulo = interpolate(t.idioma.atual, { nome: nome(atual) });

  return (
    <DropdownMenu
      className={cx('kl-language', `kl-language--${aparencia}`, className)}
      aria-label={t.idioma.seletor}
      align={alinhamento}
      menuWidth="11rem"
      items={[
        { type: 'title', label: t.idioma.seletor },
        ...idiomas.map((i) => ({ id: i, label: nome(i), icon: <Flag language={i} />, active: i === atual })),
      ]}
      onSelect={(id) => id !== atual && mudar?.(id)}
      trigger={(props, aberto) => (
        <button
          type="button"
          {...props}
          className={cx('kl-language-trigger', aparencia === 'icon' && 'kl-tb-icon', aberto && (aparencia === 'icon' ? 'kl-menu-open' : 'is-aberto'))}
          aria-label={rotulo}
          title={aparencia === 'icon' ? rotulo : undefined}
          // the language name read in that language
          lang={atual}
        >
          <Flag language={atual} />
          {aparencia === 'button' && (
            <>
              <span className="kl-language-name">{nome(atual)}</span>
              <Icon icon="chevron-down" className="kl-language-arrow" />
            </>
          )}
        </button>
      )}
    />
  );
}
