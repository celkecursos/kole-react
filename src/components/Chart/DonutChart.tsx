import { useState, type MouseEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Column } from '../Table/Table';
import { lerNumero } from './scales';
import { Amostra, MolduraGrafico, corDaSerie, usePontoAtivo, useSeriesOcultas, useTextosGrafico } from './ChartFrame';
import type { ChartDatum, ChartBaseProps } from './types';
import './DonutChart.css';
import { useLanguage } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface DonutChartProps extends ChartBaseProps {
  /** Each item is a slice. Zero, negative or missing values are left out. */
  data: ChartDatum[];
  /** Field with the slice's name (e.g. the category). */
  labelKey: string;
  valueKey: string;
  /** Field with each slice's color (default: `--chart-1`, `--chart-2`… in order). */
  colorKey?: string;
  /** Formats the values (default: Brazilian number). E.g. `(v) => formatCurrency(v)`. */
  format?: (valor: number) => string;
  /** Center text when no slice is active. Default: "Total" and the sum of the visible ones. */
  center?: { label?: string; value?: string };
  /**
   * Merges the smallest into an "Outros" slice from this count on (e.g. `6` shows the 5 largest and
   * "Outros"). Without it, shows all.
   */
  maxSlices?: number;
  othersLabel?: string;
  /** Ring thickness, as a fraction of the radius (0.1 to 0.9). Default `0.32`. */
  thickness?: number;
  /** Legend beside it (`side`, if it fits) or `below`. Default `side`. */
  legendPosition?: 'side' | 'below';
  /** Click on a slice (e.g. filter the category's transactions). */
  onSelect?: (item: ChartDatum, indice: number) => void;
}

interface Fatia {
  key: string;
  label: string;
  value: number;
  color: string;
  /** Index in `data` (-1 = "Others"). */
  index: number;
}

const TAU = Math.PI * 2;
/** Below this width, the legend moves below the ring. */
const LARGURA_LADO = 460;

function fatiasDe({ data: dados, labelKey: chaveRotulo, valueKey: chaveValor, colorKey: chaveCor, maxSlices: maxFatias, othersLabel: rotuloOutros }: DonutChartProps & { othersLabel: string }): Fatia[] {
  const todas: Fatia[] = [];
  dados.forEach((d, indice) => {
    const v = lerNumero(d[chaveValor]);
    if (v === null || v <= 0) return;
    const cor = chaveCor && typeof d[chaveCor] === 'string' ? (d[chaveCor] as string) : corDaSerie(indice);
    todas.push({ key: `f${indice}`, label: String(d[chaveRotulo] ?? ''), value: v, color: cor, index: indice });
  });
  if (!maxFatias || todas.length <= maxFatias) return todas;
  const ordenadas = [...todas].sort((a, b) => b.value - a.value);
  const ficam = ordenadas.slice(0, Math.max(1, maxFatias - 1));
  const resto = ordenadas.slice(ficam.length);
  // keeps the original order among the ones that stay
  const visiveis = todas.filter((f) => ficam.includes(f));
  return [...visiveis, { key: 'outros', label: rotuloOutros, value: resto.reduce((s, f) => s + f.value, 0), color: 'var(--chart-text)', index: -1 }];
}

/** Point on the circle; angle 0 = top, clockwise. */
const ponto = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;

function arco(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  // full circle: two half arcs (a 360° SVG arc doesn't draw)
  if (a1 - a0 >= TAU - 1e-6) {
    const m = a0 + Math.PI;
    return `${arco(cx, cy, r0, r1, a0, m)} ${arco(cx, cy, r0, r1, m, a0 + TAU)}`;
  }
  const grande = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = ponto(cx, cy, r1, a0);
  const [x1, y1] = ponto(cx, cy, r1, a1);
  const [x2, y2] = ponto(cx, cy, r0, a1);
  const [x3, y3] = ponto(cx, cy, r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 ${grande} 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 ${grande} 0 ${x3} ${y3}Z`;
}

/** Share of each part in a whole (expenses by category, portfolio, sales channels). */
export function DonutChart(props: DonutChartProps) {
  const tg = useTextosGrafico();
  const idioma = useLanguage();
  const pct = (v: number) => numberFormat(idioma, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  const { format: formatar = (v: number) => numberFormat(idioma, { maximumFractionDigits: 2 }).format(v), labelKey: chaveRotulo, valueKey: chaveValor } = props;
  const [ocultas, alternar] = useSeriesOcultas();
  const fatias = fatiasDe({ ...props, othersLabel: props.othersLabel ?? tg.outros });
  const total = fatias.reduce((s, f) => s + f.value, 0);

  const tabela = () => {
    const colunas: Column<ChartDatum>[] = [
      { field: 'rotulo', label: chaveRotulo === 'rotulo' ? tg.item : chaveRotulo[0].toUpperCase() + chaveRotulo.slice(1) },
      { field: 'valor', label: chaveValor === 'valor' ? tg.valor : chaveValor[0].toUpperCase() + chaveValor.slice(1), align: 'right', format: (v) => formatar(v as number) },
      { field: 'parte', label: tg.participacao, align: 'right', format: (v) => pct(v as number) },
    ];
    return { columns: colunas, rows: fatias.map((f) => ({ rotulo: f.label, valor: f.value, parte: f.value / total })) };
  };

  return (
    // the legend is its own (with value and %): the frame's one is turned off
    <MolduraGrafico {...props} semDados={fatias.length === 0} itensLegenda={[]} table={tabela}>
      {(largura) => <Anel {...props} format={formatar} width={largura} fatias={fatias} ocultas={ocultas} alternar={(c) => alternar(c, fatias.length)} />}
    </MolduraGrafico>
  );
}

function Anel({
  title: titulo,
  description: descricao,
  height: altura = 240,
  legend: legenda = true,
  center: centro,
  thickness: espessura = 0.32,
  legendPosition: posicaoLegenda = 'side',
  onSelect: aoEscolher,
  data: dados,
  format: formatar,
  width: largura,
  fatias,
  ocultas,
  alternar,
}: DonutChartProps & {
  format: (v: number) => string;
  width: number;
  fatias: Fatia[];
  ocultas: ReadonlySet<string>;
  alternar: (chave: string) => void;
}) {
  const tg = useTextosGrafico();
  const idioma = useLanguage();
  const visiveis = fatias.filter((f) => !ocultas.has(f.key));
  const { ativo, setAtivo, aoTeclar } = usePontoAtivo(visiveis.length);
  const [focado, setFocado] = useState(false);
  const total = visiveis.reduce((s, f) => s + f.value, 0);

  const aoLado = legenda && posicaoLegenda === 'side' && largura >= LARGURA_LADO;
  const lado = Math.max(120, Math.min(altura, aoLado ? largura * 0.45 : largura));
  const c = lado / 2;
  const r1 = c - 6;
  const r0 = r1 * (1 - Math.min(0.9, Math.max(0.1, espessura)));

  // accumulated angles; a minimal gap separates the slices
  let acc = 0;
  const arcos = visiveis.map((f) => {
    const a0 = (acc / total) * TAU;
    acc += f.value;
    return { ...f, a0, a1: (acc / total) * TAU };
  });

  const naPosicao = (e: MouseEvent<HTMLDivElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left - c;
    const y = e.clientY - r.top - c;
    const d = Math.hypot(x, y);
    if (d < r0 - 4 || d > r1 + 8) return null;
    let a = Math.atan2(x, -y);
    if (a < 0) a += TAU;
    const i = arcos.findIndex((f) => a >= f.a0 && a < f.a1);
    return i < 0 ? null : i;
  };

  const f = ativo === null ? null : arcos[ativo];
  const parte = (v: number) => numberFormat(idioma, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(total ? v / total : 0);
  const textoAtivo = f ? `${f.label}: ${formatar(f.value)}, ${parte(f.value)}` : '';
  const resumo = [titulo, descricao, interpolate(tg.totalDe, { valor: formatar(total) }), ...arcos.map((a) => `${a.label} ${parte(a.value)}`)].filter(Boolean).join('. ');

  return (
    <div className={cx('kl-donut', aoLado ? 'kl-donut--side' : 'kl-donut--below')}>
      <div
        className={cx('kl-chart-plot', 'kl-donut-plot', aoEscolher && f && 'is-clicavel')}
        style={{ width: lado, height: lado }}
        role="img"
        aria-label={resumo}
        tabIndex={0}
        onPointerMove={(e) => setAtivo(naPosicao(e))}
        onPointerDown={(e) => setAtivo(naPosicao(e))}
        onPointerLeave={() => !focado && setAtivo(null)}
        onClick={(e) => {
          const i = naPosicao(e);
          const alvo = i === null ? null : arcos[i];
          if (alvo && alvo.index >= 0) aoEscolher?.(dados[alvo.index], alvo.index);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && f && f.index >= 0 && aoEscolher) {
            e.preventDefault();
            aoEscolher(dados[f.index], f.index);
            return;
          }
          aoTeclar(e);
        }}
        onFocus={() => {
          setFocado(true);
          if (ativo === null && visiveis.length) setAtivo(0);
        }}
        onBlur={() => {
          setFocado(false);
          setAtivo(null);
        }}
      >
        <svg className="kl-chart-svg kl-donut-svg" width={lado} height={lado} aria-hidden="true">
          <g className="kl-donut-slices" style={{ transformOrigin: `${c}px ${c}px` }}>
            {arcos.map((a, i) => (
              <path
                key={a.key}
                className={cx('kl-donut-slice', ativo !== null && i !== ativo && 'is-apagada')}
                d={arco(c, c, i === ativo ? r0 - 2 : r0, i === ativo ? r1 + 5 : r1, a.a0, a.a1)}
                fill={a.color}
              />
            ))}
          </g>
        </svg>
        <div className="kl-donut-center" aria-hidden="true" style={{ width: r0 * 1.6 }}>
          <span className="kl-donut-center-label">{f ? f.label : centro?.label ?? tg.total}</span>
          <span className="kl-donut-center-value">{f ? formatar(f.value) : centro?.value ?? formatar(total)}</span>
          {f && <span className="kl-donut-center-part">{parte(f.value)}</span>}
        </div>
      </div>
      {legenda && (
        <ul className="kl-donut-legend" aria-label={interpolate(tg.fatias, { titulo })}>
          {fatias.map((fatia) => {
            const oculta = ocultas.has(fatia.key);
            const i = arcos.findIndex((a) => a.key === fatia.key);
            return (
              <li key={fatia.key}>
                <button
                  type="button"
                  className={cx('kl-donut-legend-item', oculta && 'is-oculta', i >= 0 && i === ativo && 'is-ativa')}
                  aria-pressed={!oculta}
                  title={oculta ? tg.mostrarFatia : tg.esconderFatia}
                  onClick={() => alternar(fatia.key)}
                  onPointerEnter={() => i >= 0 && setAtivo(i)}
                  onPointerLeave={() => !focado && setAtivo(null)}
                >
                  <Amostra color={fatia.color} forma="point" />
                  <span className="kl-donut-legend-label">{fatia.label}</span>
                  <span className="kl-donut-legend-value">{formatar(fatia.value)}</span>
                  <span className="kl-donut-legend-part">{oculta ? '—' : parte(fatia.value)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="kl-sr" aria-live="polite">
        {textoAtivo}
      </div>
    </div>
  );
}
