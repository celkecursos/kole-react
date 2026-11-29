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
  onIndexChange: (index: number) => void;
}

// arrows belong to the control when focus is on one of these
const CONTROLS = 'video, audio, input, textarea, select, [contenteditable=""], [contenteditable="true"]';

/** Full-screen viewer that pages through a list of attachments (buttons or ← →). */
export function FileDialog({ open, onClose, files, index, onIndexChange }: FileDialogProps) {
  const t = useMessages();
  const total = files.length;
  const i = Math.max(0, Math.min(index, total - 1));
  const current = files[i] ?? null;

  useEffect(() => {
    if (!open || total < 2) return;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.(CONTROLS)) return;
      if (e.key === 'ArrowLeft' && i > 0) onIndexChange(i - 1);
      else if (e.key === 'ArrowRight' && i < total - 1) onIndexChange(i + 1);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [open, total, i, onIndexChange]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="full"
      icon="paperclip"
      title={current?.name || t.attachment.attachment}
      subtitle={current?.size ? formatBytes(current.size) : undefined}
      className="kl-dialog-file"
      footer={
        total > 1 ? (
          <>
            <span className="kl-dialog-file-pos" aria-live="polite">
              {interpolate(t.attachment.counter, { n: i + 1, total })}
            </span>
            <Button label={t.common.previous} icon="chevron-left" severity="secondary" disabled={i === 0} onClick={() => onIndexChange(i - 1)} />
            <Button
              label={t.common.next}
              icon="chevron-right"
              iconPosition="right"
              severity="secondary"
              disabled={i === total - 1}
              onClick={() => onIndexChange(i + 1)}
            />
          </>
        ) : undefined
      }
    >
      <FileViewer file={current} />
    </Dialog>
  );
}
