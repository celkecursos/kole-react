import { useRef, useState } from 'react';
import { Button, AttachmentField, useToast, type Attachment, type AttachmentFieldRef } from '../../../../src';

// attachment already saved on the server: comes with a url (the viewer opens the image)
const SAVED: Attachment[] = [
  {
    name: 'logo-loja.svg',
    size: 1_840,
    type: 'image/svg+xml',
    url: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#1f5fe0"/><circle cx="160" cy="100" r="56" fill="#fff"/></svg>')}`,
  },
  { name: 'contrato-social.pdf', size: 482_000, type: 'application/pdf' },
];

export default function Example() {
  const toast = useToast();
  const ref = useRef<AttachmentFieldRef>(null);
  const [attachments, setAttachments] = useState<Attachment[]>(SAVED);

  const send = () => {
    // the real File (for upload) comes out through ref.getFile(attachment); already saved ones return null
    const updated = attachments.filter((a) => ref.current?.getFile(a));
    toast.info('Upload simulado', `${updated.length} arquivo(s) novo(s)`);
  };

  return (
    <div className="demo-pilha-p">
      <AttachmentField
        ref={ref}
        label="Documentos da empresa"
        accept="image/*,.pdf"
        maxSize={5 * 1024 * 1024}
        tooltip="Imagens ou PDF, até 5 MB cada."
        value={attachments}
        onChange={setAttachments}
      />
      <div className="demo-linha">
        <Button label="Enviar" icon="upload" severity="secondary" onClick={send} />
      </div>
    </div>
  );
}
