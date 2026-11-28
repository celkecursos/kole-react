import { useId, type FormEvent } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../../utils/Icon';
import './SearchInput.css';
import { useMessages } from '../../i18n/context';

export interface SearchInputProps {
  value: string;
  onChange: (valor: string) => void;
  /** Enter ou o botão. Recebe o termo sem espaços nas pontas. */
  onSearch?: (termo: string) => void;
  placeholder?: string;
  /** Nome do campo para leitor de tela. Padrão: o `placeholder`. */
  label?: string;
  buttonLabel?: string;
  /** `default` = pílula clara · `featured` = pílula branca grande com botão laranja, para a faixa marinha. */
  appearance?: 'default' | 'accent';
  className?: string;
}

/** Busca em pílula com botão (`role="search"`), como nas faixas e listagens do site. */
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
