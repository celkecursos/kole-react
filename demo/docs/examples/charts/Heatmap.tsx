import { Heatmap, type HeatmapCell } from '../../../../src';

const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const HOURS = ['8h', '10h', '12h', '14h', '16h', '18h'];
const BASE = [12, 18, 34, 22, 26, 31];

const VALUES: HeatmapCell[] = HOURS.flatMap((time, h) =>
  DAYS.map((day, d) => ({ row: time, column: day, value: Math.round(BASE[h] * (d === 5 ? 0.6 : 1 + d * 0.05)) })),
);

export default function Example() {
  return (
    <Heatmap
      title="Pedidos por hora e dia"
      description="Quanto mais escura a célula, mais pedidos. Picos no almoço e no fim da tarde."
      rows={HOURS}
      columns={DAYS}
      values={VALUES}
      unit="pedidos"
      rowsLabel="Hora"
    />
  );
}
