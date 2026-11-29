import { useEffect, useState } from 'react';
import { Button, Progress } from '../../../../src';

export default function Example() {
  const [value, setValue] = useState<number | null>(null);

  // in the app: the upload progress (XMLHttpRequest.upload.onprogress) or the import's
  useEffect(() => {
    if (value === null || value >= 100) return;
    const t = setTimeout(() => setValue((v) => Math.min(100, (v ?? 0) + 10)), 250);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="demo-pilha-p">
      <Progress label="Importação da planilha" value={value ?? 0} showValue="end" color={value === 100 ? 'success' : 'primary'} appearance="striped" animated={value !== null && value < 100} />
      <div className="demo-linha">
        <Button label="Importar" icon="upload" appearance="outline" onClick={() => setValue(0)} disabled={value !== null && value < 100} />
      </div>
    </div>
  );
}
