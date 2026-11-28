import { useEffect, useState } from 'react';
import { Button, Progress } from '../../../../src';

export default function Exemplo() {
  const [valor, setValor] = useState<number | null>(null);

  // in the app: the upload progress (XMLHttpRequest.upload.onprogress) or the import's
  useEffect(() => {
    if (valor === null || valor >= 100) return;
    const t = setTimeout(() => setValor((v) => Math.min(100, (v ?? 0) + 10)), 250);
    return () => clearTimeout(t);
  }, [valor]);

  return (
    <div className="demo-pilha-p">
      <Progress label="Importação da planilha" value={valor ?? 0} showValue="end" color={valor === 100 ? 'success' : 'primary'} appearance="striped" animated={valor !== null && valor < 100} />
      <div className="demo-linha">
        <Button label="Importar" icon="upload" appearance="outline" onClick={() => setValor(0)} disabled={valor !== null && valor < 100} />
      </div>
    </div>
  );
}
