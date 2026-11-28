import { Progress } from '../../../../src';

export default function Exemplo() {
  return (
    <div className="demo-pilha">
      <Progress label="Envio dos arquivos" value={42} showValue="end" />
      <Progress label="Meta do mês" value={78} color="success" height="lg" showValue="inside" milestones={[50, 100]} />
      <Progress label="Importação" value={65} color="accent" appearance="striped" animated showValue="popover" />
      {/* segments: several parts in the same bar */}
      <Progress
        label="Espaço usado"
        max={100}
        segments={[
          { value: 35, color: 'primary', label: 'Documentos' },
          { value: 20, color: 'success', label: 'Imagens' },
          { value: 10, color: 'warning', label: 'Outros' },
        ]}
      />
    </div>
  );
}
