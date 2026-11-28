import { useState } from 'react';
import { MessageInput, DropdownMenu, useToast, type MessageAttachment } from '../../../../src';

let id = 0;

export default function Exemplo() {
  const toast = useToast();
  const [texto, setTexto] = useState('');
  const [anexos, setAnexos] = useState<MessageAttachment[]>([
    { id: 'a', name: 'contrato-transportadora.pdf', size: 482_000, type: 'application/pdf' },
    { id: 'b', name: 'planilha-de-fretes.xlsx', size: 96_000, progress: 60 },
    { id: 'c', name: 'video-da-reuniao.mp4', error: 'Maior que 20 MB' },
  ]);
  // arrastar para o campo ou colar (Ctrl+V) também chama aoAdicionarArquivos
  const adicionar = (arquivos: File[]) => setAnexos((l) => [...l, ...arquivos.map((f) => ({ id: ++id, name: f.name, size: f.size, type: f.type }))]);

  return (
    <MessageInput
      value={texto}
      onChange={setTexto}
      onSend={(t) => toast.info('Enviar', `${t || '(só anexos)'} · ${anexos.length} anexo(s)`)}
      attachments={anexos}
      onAttachmentRemove={(idAnexo) => setAnexos((l) => l.filter((a) => a.id !== idAnexo))}
      onFilesAdd={adicionar}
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
          onSelect={(opcao) => toast.info('Escolheu', opcao)}
        />
      }
    />
  );
}
