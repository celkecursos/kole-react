import { Icon } from '../../utils/Icon';
import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Attachment } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { Avatar } from '../Avatar/Avatar';
import { FileDialog } from './FileDialog';
import './File.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export type PhotoInput = string | Attachment | readonly (string | Attachment)[] | null | undefined;

export interface PhotoProps {
  /** A foto ou a coleção: URL, `Attachment` ou lista misturando os dois. */
  photos?: PhotoInput;
  /** De quem é a foto: vira o `alt` e as iniciais do avatar sem foto. */
  name: string;
  size?: 'sm' | 'md' | 'lg';
  /** Válvulas de escape da escala (ex.: `13rem`). */
  height?: string;
  width?: string;
  /** Clique abre a galeria em tela cheia. Não use dentro de outro alvo clicável. */
  zoomable?: boolean;
  /** Qual foto da coleção (padrão: 0). */
  index?: number;
  onIndexChange?: (indice: number) => void;
  onZoom?: (indice: number) => void;
  /** Substitui o avatar padrão quando não há foto (ex.: "Foto indisponível"). */
  noPhoto?: ReactNode;
  /** Conteúdo sobre a imagem (selo, marca d'água). */
  overlay?: ReactNode;
  className?: string;
}

const AVATAR = { sm: '3rem', md: '4.5rem', lg: '6rem' };

const normalizarFotos = (f: PhotoInput): Attachment[] =>
  (f == null ? [] : Array.isArray(f) ? f : [f])
    .map((x) => (typeof x === 'string' ? { nome: '', tamanho: 0, tipo: 'image/*', url: x } : x))
    .filter((x): x is Attachment => !!x?.url?.trim());

/**
 * Moldura de foto em tamanho de leitura: fundo desfocado da própria foto,
 * sombra e anel. Entre o `Avatar` (miniatura) e o `FileDialog` (tela cheia).
 */
export function Photo({
  photos: fotos,
  name: nome,
  size: tamanho = 'md',
  height: altura,
  width: largura,
  zoomable: ampliavel = false,
  index: indiceExterno,
  onIndexChange: aoMudarIndice,
  onZoom: aoAmpliar,
  noPhoto: semFoto,
  overlay: sobreposto,
  className,
}: PhotoProps) {
  const t = useMessages();
  const lista = normalizarFotos(fotos);
  const [indiceInterno, setIndiceInterno] = useState(0);
  const [aberto, setAberto] = useState(false);
  const indice = Math.max(0, Math.min(indiceExterno ?? indiceInterno, lista.length - 1));
  const mudar = (i: number) => {
    setIndiceInterno(i);
    aoMudarIndice?.(i);
  };
  const atual = lista[indice];
  const estilo: CSSProperties = { height: altura, width: largura };

  if (!atual) {
    return (
      <div className={cx('kl-photo', `kl-photo--${tamanho}`, className)} style={estilo}>
        {semFoto ?? <Avatar name={nome} tone="dark" format="square" size={AVATAR[tamanho]} />}
        {sobreposto && <div className="kl-photo-overlapping">{sobreposto}</div>}
      </div>
    );
  }

  const exibida = atual.thumbnail ?? atual.url!;
  return (
    <div className={cx('kl-photo', `kl-photo--${tamanho}`, className)} style={estilo}>
      {/* fundo: a menor versão disponível, já que vai desfocada */}
      <div className="kl-photo-background" style={{ backgroundImage: `url("${exibida}")` }} aria-hidden="true" />
      <img className="kl-photo-img" src={exibida} alt={nome ? interpolate(t.anexo.fotoDe, { nome }) : t.anexo.foto} />
      {ampliavel && (
        <button
          type="button"
          className="kl-photo-zoom"
          aria-label={nome ? interpolate(t.anexo.ampliarFotoDe, { nome }) : t.anexo.ampliarFoto}
          onClick={() => {
            aoAmpliar?.(indice);
            setAberto(true);
          }}
        >
          <span className="kl-photo-magnifier" aria-hidden="true">
            <Icon icon="zoom-in" />
          </span>
        </button>
      )}
      {sobreposto && <div className="kl-photo-overlapping">{sobreposto}</div>}
      {ampliavel && (
        <FileDialog
          open={aberto}
          onClose={() => setAberto(false)}
          files={lista.map((a, i) => ({ ...a, name: a.name || (lista.length > 1 ? interpolate(t.anexo.fotoN, { n: i + 1 }) : t.anexo.foto) }))}
          index={indice}
          onIndexChange={mudar}
        />
      )}
    </div>
  );
}
