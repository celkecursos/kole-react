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
  onFail?: (file: Attachment) => void;
  className?: string;
}

const LEVELS = [1, 1.5, 2, 3, 4];

/**
 * Display surface of ONE attachment: image (zoom, rotate, drag), native PDF,
 * video and audio; anything else falls into a state with a "Download" button.
 */
export function FileViewer({ file, onFail, className }: FileViewerProps) {
  // the attachment's identity resets zoom/rotation/drag when switching files
  const key = file ? `${file.url ?? ''}|${file.name}` : 'vazio';
  return (
    <div className={cx('kl-viewer', className)}>
      <Content key={key} file={file} onFail={onFail} />
    </div>
  );
}

function Content({ file, onFail }: Omit<FileViewerProps, 'className'>) {
  const t = useMessages();
  const [failed, setFailed] = useState(false);
  const url = file?.url?.trim();
  const type = file ? fileKind(file.type, file.name) : 'other';
  const fail = () => {
    setFailed(true);
    if (file) onFail?.(file);
  };

  if (!file || !url || failed || type === 'other') {
    const detail = [file?.name, file?.size ? formatBytes(file.size) : ''].filter(Boolean).join(' · ');
    return (
      <div className="kl-viewer-unavailable">
        <EmptyState
          icon={file ? fileIcon(file.type, file.name) : 'file'}
          title={url ? t.attachment.previewUnavailable : t.attachment.fileUnavailable}
          description={detail || undefined}
        >
          {url && (
            <a className="kl-viewer-download" href={url} download={file?.name} target="_blank" rel="noreferrer">
              <Icon icon="download" />
              Baixar
            </a>
          )}
        </EmptyState>
      </div>
    );
  }

  if (type === 'image') return <Image url={url} name={file.name} onFail={fail} />;
  if (type === 'pdf') return <iframe className="kl-viewer-pdf" src={url} title={file.name || t.attachment.pdf} />;
  if (type === 'video')
    return (
      <video className="kl-viewer-video" src={url} controls preload="metadata" onError={fail}>
        <track kind="captions" />
      </video>
    );
  return (
    <div className="kl-viewer-audio">
      <Icon icon="volume-2" />
      <span className="kl-viewer-audio-name">{file.name}</span>
      <audio src={url} controls preload="metadata" onError={fail} />
    </div>
  );
}

function Image({ url, name, onFail }: { url: string; name: string; onFail: () => void }) {
  const t = useMessages();
  const [level, setLevel] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const zoom = LEVELS[level];

  const clamp = (x: number, y: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return { x, y };
    // the image never leaves the visible area completely
    const mx = (r.width * (zoom - 1)) / 2 + r.width * 0.25;
    const my = (r.height * (zoom - 1)) / 2 + r.height * 0.25;
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };

  const changeLevel = (n: number) => {
    const next = Math.max(0, Math.min(LEVELS.length - 1, n));
    setLevel(next);
    if (next === 0) setPan({ x: 0, y: 0 });
  };
  const fit = () => {
    setLevel(0);
    setPan({ x: 0, y: 0 });
  };
  const rotate = () => {
    setRotation((g) => (g + 90) % 360);
    setPan({ x: 0, y: 0 });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') changeLevel(level + 1);
    else if (e.key === '-' || e.key === '_') changeLevel(level - 1);
    else if (e.key === '0') fit();
    else if (e.key === 'r' || e.key === 'R') rotate();
    else return;
    e.preventDefault();
  };

  const onPress = (e: PointerEvent) => {
    if (zoom <= 1) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
  };
  const onMove = (e: PointerEvent) => {
    const a = drag.current;
    if (!a) return;
    setPan(clamp(a.px + e.clientX - a.x, a.py + e.clientY - a.y));
  };

  return (
    <div className="kl-viewer-img">
      <div
        ref={stage}
        className={cx('kl-viewer-stage', zoom > 1 && 'is-zoomed')}
        tabIndex={0}
        role="img"
        aria-label={name ? interpolate(t.attachment.imageOf, { name }) : t.attachment.image}
        onKeyDown={onKeyDown}
        onDoubleClick={() => (level === 0 ? setLevel(LEVELS.indexOf(2)) : fit())}
        onPointerDown={onPress}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <img
          src={url}
          alt=""
          draggable={false}
          onError={onFail}
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)` }}
        />
      </div>
      <div className="kl-viewer-bar" role="toolbar" aria-label={t.attachment.imageControls}>
        <Button icon="zoom-out" severity="secondary" appearance="text" tooltip={t.attachment.zoomOut} aria-label={t.attachment.zoomOut} disabled={level === 0} onClick={() => changeLevel(level - 1)} />
        <span className="kl-viewer-zoom" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          icon="zoom-in"
          severity="secondary"
          appearance="text"
          tooltip={t.attachment.zoomIn} aria-label={t.attachment.zoomIn}
          disabled={level === LEVELS.length - 1}
          onClick={() => changeLevel(level + 1)}
        />
        <Button icon="maximize" severity="secondary" appearance="text" tooltip={t.attachment.fit} aria-label={t.attachment.fit} onClick={fit} />
        <Button icon="refresh-cw" severity="secondary" appearance="text" tooltip={t.attachment.rotate} aria-label={t.attachment.rotate} onClick={rotate} />
      </div>
    </div>
  );
}
