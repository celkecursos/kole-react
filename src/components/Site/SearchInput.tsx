import { useId, type FormEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './SearchInput.css';
import { useMessages } from '../../i18n/context';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Enter or the button. Receives the term trimmed. */
  onSearch?: (term: string) => void;
  placeholder?: string;
  /** Field name for screen readers. Default: the `placeholder`. */
  label?: string;
  buttonLabel?: string;
  /** `default` = light pill · `featured` = large white pill with an orange button, for the navy strip. */
  appearance?: 'default' | 'accent';
  className?: string;
}

/** Pill search with a button (`role="search"`), as in the site's strips and listings. */
export function SearchInput({ value, onChange, onSearch, placeholder: placeholderProp, label: labelText, buttonLabel: buttonLabelProp, appearance: appearance = 'default', className }: SearchInputProps) {
  const t = useMessages();
  const placeholder = placeholderProp ?? t.site.search;
  const buttonLabel = buttonLabelProp ?? t.common.search;
  const id = useId();
  const send = (e: FormEvent) => {
    e.preventDefault();
    onSearch?.(value.trim());
  };
  return (
    <form role="search" className={cx('kl-search-input', `kl-search-input--${appearance}`, className)} onSubmit={send}>
      <label className="kl-sr" htmlFor={id}>
        {labelText ?? placeholder}
      </label>
      <Icon icon="search" className="kl-search-input-icon" />
      <input id={id} className="kl-search-input-input" type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <button type="submit" className="kl-search-input-button">
        {buttonLabel}
      </button>
    </form>
  );
}
