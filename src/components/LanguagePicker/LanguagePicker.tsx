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
  /** Idiomas oferecidos, na ordem do menu. Padrão: pt-BR, inglês e espanhol. */
  languages?: readonly Language[];
  /** Idioma atual. Padrão: o do `PreferencesProvider`. */
  value?: Language;
  /** Padrão: troca o idioma do `PreferencesProvider` (que avisa o sistema em `onLanguageChange`). */
  onChange?: (idioma: Language) => void;
  /**
   * `icon` = só a bandeira, num botão redondo (topo da `AppShell`) ·
   * `button` = bandeira e nome do idioma (tela de login, preferências).
   */
  appearance?: 'icon' | 'button';
  align?: MenuAlign;
  className?: string;
}

/**
 * Troca o idioma dos textos da biblioteca. Cada idioma aparece com o nome no
 * próprio idioma ("Português", "English", "Español") e a bandeira; o atual
 * fica marcado.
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
          // o nome do idioma lido no próprio idioma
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
