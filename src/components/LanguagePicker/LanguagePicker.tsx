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
  onChange?: (language: Language) => void;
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
export function LanguagePicker({ languages: languages = BUILTIN_LANGUAGES, value, onChange, appearance: appearance = 'button', align: align = 'end', className }: LanguagePickerProps) {
  const t = useMessages();
  const fromContext = useLanguage();
  const prefs = useOptionalPreferences();
  const current = value ?? fromContext;
  const change = onChange ?? prefs?.setLanguage;
  const name = (i: Language) => getMessages(i).language.name;
  const label = interpolate(t.language.current, { name: name(current) });

  return (
    <DropdownMenu
      className={cx('kl-language', `kl-language--${appearance}`, className)}
      aria-label={t.language.picker}
      align={align}
      menuWidth="11rem"
      items={[
        { type: 'title', label: t.language.picker },
        ...languages.map((i) => ({ id: i, label: name(i), icon: <Flag language={i} />, active: i === current })),
      ]}
      onSelect={(id) => id !== current && change?.(id)}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          className={cx('kl-language-trigger', appearance === 'icon' && 'kl-tb-icon', open && (appearance === 'icon' ? 'kl-menu-open' : 'is-open'))}
          aria-label={label}
          title={appearance === 'icon' ? label : undefined}
          // the language name read in that language
          lang={current}
        >
          <Flag language={current} />
          {appearance === 'button' && (
            <>
              <span className="kl-language-name">{name(current)}</span>
              <Icon icon="chevron-down" className="kl-language-arrow" />
            </>
          )}
        </button>
      )}
    />
  );
}
