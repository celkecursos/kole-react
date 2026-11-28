import { useId, type FormEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './SearchInput.css';
import { useMessages } from '../../i18n/context';

export interface SearchInputProps {
  value: string;
  onChange: (valor: string) => void;
  /** Enter or the button. Receives the term trimmed. */
  onSearch?: (termo: string) => void;
  placeholder?: string;
  /** Field name for screen readers. Default: the `placeholder`. */
  label?: string;
  buttonLabel?: string;
  /** `default` = light pill · `featured` = large white pill with an orange button, for the navy strip. */
  appearance?: 'default' | 'accent';
  className?: string;
}

/** Pill search with a button (`role="search"`), as in the site's strips and listings. */
export function SearchInput({ value: valor, onChange: aoMudar, onSearch: aoPesquisar, placeholder: placeholderProp, label: rotulo, buttonLabel: rotuloBotaoProp, appearance: aparencia = 'default', className }: SearchInputProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.site.pesquisar;
  const rotuloBotao = rotuloBotaoProp ?? t.comum.buscar;
  const id = useId();
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    aoPesquisar?.(valor.trim());
  };
  return (
    <form role="search" className={cx('kl-search-input', `kl-search-input--${aparencia}`, className)} onSubmit={enviar}>
      <label className="kl-sr" htmlFor={id}>
        {rotulo ?? placeholder}
      </label>
      <Icon icon="search" className="kl-search-input-icon" />
      <input id={id} className="kl-search-input-input" type="search" value={valor} placeholder={placeholder} onChange={(e) => aoMudar(e.target.value)} />
      <button type="submit" className="kl-search-input-button">
        {rotuloBotao}
      </button>
    </form>
  );
}
