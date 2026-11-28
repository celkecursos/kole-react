import { Icon } from '../../utils/Icon';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatBytes, fileIcon, fileKind, type Attachment } from '../../utils/attachments';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { EmptyState } from '../EmptyState/EmptyState';
import './File.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface FileViewerProps {
  file: Attachment | null;
  /** The image/video/audio failed to load (expired URL, 404, codec). */
  onFail?: (arquivo: Attachment) => void;
  className?: string;
}

const NIVEIS = [1, 1.5, 2, 3, 4];

/**
 * Display surface of ONE attachment: image (zoom, rotate, drag), native PDF,
 * video and audio; anything else falls into a state with a "Download" button.
 */
export function FileViewer({ file: arquivo, onFail: aoFalhar, className }: FileViewerProps) {
  // the attachment's identity resets zoom/rotation/drag when switching files
  const chave = arquivo ? `${arquivo.url ?? ''}|${arquivo.name}` : 'vazio';
  return (
    <div className={cx('kl-viewer', className)}>
      <Conteudo key={chave} file={arquivo} onFail={aoFalhar} />
    </div>
  );
}

function Conteudo({ file: arquivo, onFail: aoFalhar }: Omit<FileViewerProps, 'className'>) {
  const t = useMessages();
  const [falhou, setFalhou] = useState(false);
  const url = arquivo?.url?.trim();
  const tipo = arquivo ? fileKind(arquivo.type, arquivo.name) : 'other';
  const falhar = () => {
    setFalhou(true);
    if (arquivo) aoFalhar?.(arquivo);
  };

  if (!arquivo || !url || falhou || tipo === 'other') {
    const detalhe = [arquivo?.name, arquivo?.size ? formatBytes(arquivo.size) : ''].filter(Boolean).join(' · ');
    return (
      <div className="kl-viewer-unavailable">
        <EmptyState
          icon={arquivo ? fileIcon(arquivo.type, arquivo.name) : 'file'}
          title={url ? t.anexo.previaIndisponivel : t.anexo.arquivoIndisponivel}
          description={detalhe || undefined}
        >
          {url && (
            <a className="kl-viewer-download" href={url} download={arquivo?.name} target="_blank" rel="noreferrer">
              <Icon icon="download" />
              Baixar
            </a>
          )}
        </EmptyState>
      </div>
    );
  }

  if (tipo === 'image') return <Imagem url={url} name={arquivo.name} onFail={falhar} />;
  if (tipo === 'pdf') return <iframe className="kl-viewer-pdf" src={url} title={arquivo.name || t.anexo.pdf} />;
  if (tipo === 'video')
    return (
      <video className="kl-viewer-video" src={url} controls preload="metadata" onError={falhar}>
        <track kind="captions" />
      </video>
    );
  return (
    <div className="kl-viewer-audio">
      <Icon icon="volume-2" />
      <span className="kl-viewer-audio-name">{arquivo.name}</span>
      <audio src={url} controls preload="metadata" onError={falhar} />
    </div>
  );
}

function Imagem({ url, name: nome, onFail: aoFalhar }: { url: string; name: string; onFail: () => void }) {
  const t = useMessages();
  const [nivel, setNivel] = useState(0);
  const [giro, setGiro] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const palco = useRef<HTMLDivElement>(null);
  const arrasto = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const zoom = NIVEIS[nivel];

  const limitar = (x: number, y: number) => {
    const r = palco.current?.getBoundingClientRect();
    if (!r) return { x, y };
    // the image never leaves the visible area completely
    const mx = (r.width * (zoom - 1)) / 2 + r.width * 0.25;
    const my = (r.height * (zoom - 1)) / 2 + r.height * 0.25;
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };

  const mudarNivel = (n: number) => {
    const novo = Math.max(0, Math.min(NIVEIS.length - 1, n));
    setNivel(novo);
    if (novo === 0) setPan({ x: 0, y: 0 });
  };
  const ajustar = () => {
    setNivel(0);
    setPan({ x: 0, y: 0 });
  };
  const girar = () => {
    setGiro((g) => (g + 90) % 360);
    setPan({ x: 0, y: 0 });
  };

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') mudarNivel(nivel + 1);
    else if (e.key === '-' || e.key === '_') mudarNivel(nivel - 1);
    else if (e.key === '0') ajustar();
    else if (e.key === 'r' || e.key === 'R') girar();
    else return;
    e.preventDefault();
  };

  const aoPressionar = (e: PointerEvent) => {
    if (zoom <= 1) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    arrasto.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const aoMover = (e: PointerEvent) => {
    const a = arrasto.current;
    if (!a) return;
    setPan(limitar(a.px + e.clientX - a.x, a.py + e.clientY - a.y));
  };

  return (
    <div className="kl-viewer-img">
      <div
        ref={palco}
        className={cx('kl-viewer-stage', zoom > 1 && 'is-ampliado')}
        tabIndex={0}
        role="img"
        aria-label={nome ? interpolate(t.anexo.imagemDe, { nome }) : t.anexo.imagem}
        onKeyDown={aoTeclar}
        onDoubleClick={() => (nivel === 0 ? setNivel(NIVEIS.indexOf(2)) : ajustar())}
        onPointerDown={aoPressionar}
        onPointerMove={aoMover}
        onPointerUp={() => (arrasto.current = null)}
        onPointerCancel={() => (arrasto.current = null)}
      >
        <img
          src={url}
          alt=""
          draggable={false}
          onError={aoFalhar}
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${giro}deg)` }}
        />
      </div>
      <div className="kl-viewer-bar" role="toolbar" aria-label={t.anexo.controlesImagem}>
        <Button icon="zoom-out" severity="secondary" appearance="text" tooltip={t.anexo.reduzir} aria-label={t.anexo.reduzir} disabled={nivel === 0} onClick={() => mudarNivel(nivel - 1)} />
        <span className="kl-viewer-zoom" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          icon="zoom-in"
          severity="secondary"
          appearance="text"
          tooltip={t.anexo.ampliar} aria-label={t.anexo.ampliar}
          disabled={nivel === NIVEIS.length - 1}
          onClick={() => mudarNivel(nivel + 1)}
        />
        <Button icon="maximize" severity="secondary" appearance="text" tooltip={t.anexo.ajustar} aria-label={t.anexo.ajustar} onClick={ajustar} />
        <Button icon="refresh-cw" severity="secondary" appearance="text" tooltip={t.anexo.girar} aria-label={t.anexo.girar} onClick={girar} />
      </div>
    </div>
  );
}
