import { useEffect } from 'react';
import { formatBytes, type Attachment } from '../../utils/attachments';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { FileViewer } from './FileViewer';
import './File.css';
import { useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export interface FileDialogProps {
  open: boolean;
  onClose: () => void;
  /** The WHOLE list; point to the clicked item with `index`. */
  files: readonly Attachment[];
  index: number;
  onIndexChange: (indice: number) => void;
}

// arrows belong to the control when focus is on one of these
const CONTROLES = 'video, audio, input, textarea, select, [contenteditable=""], [contenteditable="true"]';

/** Full-screen viewer that pages through a list of attachments (buttons or ← →). */
export function FileDialog({ open: aberto, onClose: aoFechar, files: arquivos, index: indice, onIndexChange: aoMudarIndice }: FileDialogProps) {
  const t = useMessages();
  const total = arquivos.length;
  const i = Math.max(0, Math.min(indice, total - 1));
  const atual = arquivos[i] ?? null;

  useEffect(() => {
    if (!aberto || total < 2) return;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.(CONTROLES)) return;
      if (e.key === 'ArrowLeft' && i > 0) aoMudarIndice(i - 1);
      else if (e.key === 'ArrowRight' && i < total - 1) aoMudarIndice(i + 1);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [aberto, total, i, aoMudarIndice]);

  return (
    <Dialog
      open={aberto}
      onClose={aoFechar}
      size="full"
      icon="paperclip"
      title={atual?.name || t.anexo.anexo}
      subtitle={atual?.size ? formatBytes(atual.size) : undefined}
      className="kl-dialog-file"
      footer={
        total > 1 ? (
          <>
            <span className="kl-dialog-file-pos" aria-live="polite">
              {interpolate(t.anexo.contador, { n: i + 1, total })}
            </span>
            <Button label={t.comum.anterior} icon="chevron-left" severity="secondary" disabled={i === 0} onClick={() => aoMudarIndice(i - 1)} />
            <Button
              label={t.comum.proximo}
              icon="chevron-right"
              iconPosition="right"
              severity="secondary"
              disabled={i === total - 1}
              onClick={() => aoMudarIndice(i + 1)}
            />
          </>
        ) : undefined
      }
    >
      <FileViewer file={atual} />
    </Dialog>
  );
}
