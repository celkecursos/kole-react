import { useState } from 'react';
import { MessageInput, DropdownMenu, useToast, type MessageAttachment } from '../../../../src';

let id = 0;

export default function Example() {
  const toast = useToast();
  const [text, setText] = useState('');
  const [attachments, setAttachments] = useState<MessageAttachment[]>([
    { id: 'a', name: 'contrato-transportadora.pdf', size: 482_000, type: 'application/pdf' },
    { id: 'b', name: 'planilha-de-fretes.xlsx', size: 96_000, progress: 60 },
    { id: 'c', name: 'video-da-reuniao.mp4', error: 'Maior que 20 MB' },
  ]);
  // dragging onto the field or pasting (Ctrl+V) also calls onFilesAdd
  const add = (files: File[]) => setAttachments((l) => [...l, ...files.map((f) => ({ id: ++id, name: f.name, size: f.size, type: f.type }))]);

  return (
    <MessageInput
      value={text}
      onChange={setText}
      onSend={(t) => toast.info('Enviar', `${t || '(só anexos)'} · ${attachments.length} anexo(s)`)}
      attachments={attachments}
      onAttachmentRemove={(attachmentId) => setAttachments((l) => l.filter((a) => a.id !== attachmentId))}
      onFilesAdd={add}
      extraActions={
        <DropdownMenu
          icon="plus"
          aria-label="Adicionar"
          severity="secondary"
          appearance="text"
          size="small"
          noArrow
          direction="top"
          items={[
            { id: 'anexar', label: 'Anexar arquivo', icon: 'paperclip' },
            { id: 'docs', label: 'Buscar nos documentos', icon: 'file-search' },
          ]}
          onSelect={(option) => toast.info('Escolheu', option)}
        />
      }
    />
  );
}
