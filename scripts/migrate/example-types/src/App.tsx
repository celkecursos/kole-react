// An app after the first pass of kole-migrate, with 1.0 installed: what it built on its own still uses the 0.x names.
import { AppShell, MultiSelectField, Sources, Status, Message } from '@celke/kole-react';

type Tone = 'ok' | 'warn' | 'err';

const TONES: Record<string, { rotulo: string; tom: Tone }> = {
  ready: { rotulo: 'Pronto', tom: 'ok' },
  failed: { rotulo: 'Erro', tom: 'err' },
};

const NAV = [{ itens: [{ rotulo: 'Chat', icone: 'message-square', rota: '/' }] }];

interface Stored {
  situacao: 'concluida' | 'erro';
}

interface Doc {
  id: string;
  nome: string;
  url?: string;
}

function toSource(d: Doc, i: number) {
  const base = { id: `${d.id}-${i}`, titulo: d.nome, trecho: '…' };
  return d.url ? { ...base, detalhe: 'web', href: d.url } : { ...base, detalhe: `Página ${i}` };
}

// app data that never reaches kole keeps its names
const own = { rotulo: 'só do app', valor: 1 };

export function App({ docs, stored }: { docs: Doc[]; stored: Stored }) {
  const options = docs.map((d) => ({ valor: d.id, rotulo: d.nome }));
  const ids = options.map((o) => o.valor);
  const { rotulo, tom } = TONES.ready;
  return (
    <AppShell brand={{ name: own.rotulo }} nav={NAV}>
      <MultiSelectField label="Docs" options={options} value={ids} onChange={() => {}} />
      <Sources items={docs.map(toSource)} />
      <Status label={rotulo} severity={tom} />
      <Message author="assistant" state={stored.situacao}>{own.valor}</Message>
    </AppShell>
  );
}
