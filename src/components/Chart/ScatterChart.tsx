import { useState, type PointerEvent, type ReactNode } from 'react';
import type { Column } from '../Table/Table';
import { dominioDoEixo, escalaLinear, formatarPasso, formatarValor, larguraTexto, lerNumero, linearRegression } from './scales';
import { CaixaDetalhes, MolduraGrafico, textoDetalhe, usePontoAtivo, useSeriesOcultas, useTextosGrafico, type ItemLegenda, type LinhaDetalhe } from './ChartFrame';
import type { ChartDatum, ChartAxis, ChartBaseProps } from './types';
import './ScatterChart.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface ScatterChartProps extends ChartBaseProps {
  /** Cada item é um ponto. */
  data: ChartDatum[];
  /** Eixo horizontal (numérico). */
  xAxis?: ChartAxis;
  yAxis?: ChartAxis;
  xKey: string;
  yKey: string;
  /** Campo mostrado como título da caixa de detalhes (ex.: o ano). */
  labelKey?: string;
  /** Campo booleano: pontos destacados com `--chart-2`. */
  accentKey?: string;
  /** Desenha a reta dos mínimos quadrados e mostra `r`, `r²` e `n` no canto. */
  regression?: boolean;
  /** Texto abaixo do gráfico (ex.: p-valor calculado pelo app). */
  rating?: ReactNode;
  pointsLabel?: string;
  accentLabel?: string;
  regressionLabel?: string;
}


/** "Vendas (mil R$)" · "Vendas" · "mil R$". */
function tituloDoEixo(eixo?: ChartAxis): string {
  if (!eixo) return '';
  if (eixo.label && eixo.unit) return `${eixo.label} (${eixo.unit})`;
  return eixo.label ?? eixo.unit ?? '';
}

interface Ponto {
  index: number;
  x: number;
  y: number;
  featured: boolean;
  label: string;
}

/** Cruzamento de duas medidas, um ponto por item, com reta de regressão opcional. */
export function ScatterChart(props: ScatterChartProps) {
  const { data: dados, xKey: chaveX, yKey: chaveY, labelKey: chaveRotulo, accentKey: chaveDestaque, regression: regressao, xAxis: eixoX, yAxis: eixoY } = props;
  const tg = useTextosGrafico();
  const txt = useMessages();
  const { pointsLabel: rotuloPontos = tg.pontos, accentLabel: rotuloDestaque = tg.destaque, regressionLabel: rotuloRegressao = tg.tendencia } = props;
  const [ocultas, alternar] = useSeriesOcultas();

  const itens: ItemLegenda[] = [
    { key: 'pontos', label: rotuloPontos, color: 'var(--chart-1)', shape: 'point', visible: !ocultas.has('pontos') },
    ...(chaveDestaque ? [{ key: 'destaque', label: rotuloDestaque, color: 'var(--chart-2)', shape: 'point' as const, visible: !ocultas.has('destaque') }] : []),
    ...(regressao ? [{ key: 'regressao', label: rotuloRegressao, color: 'var(--chart-text)', shape: 'line' as const, dashed: true, visible: !ocultas.has('regressao') }] : []),
  ];

  const tabela = () => {
    const colunas: Column<ChartDatum>[] = [
      ...(chaveRotulo ? [{ field: chaveRotulo, label: tg.ponto }] : []),
      { field: chaveX, label: tituloDoEixo(eixoX) || chaveX, align: 'right', format: (v) => formatarValor(lerNumero(v), { ...eixoX, unit: undefined }) },
      { field: chaveY, label: tituloDoEixo(eixoY) || chaveY, align: 'right', format: (v) => formatarValor(lerNumero(v), { ...eixoY, unit: undefined }) },
      ...(chaveDestaque ? [{ field: chaveDestaque, label: rotuloDestaque, format: (v: unknown) => (v ? txt.comum.sim : txt.comum.nao) }] : []),
    ];
    return { columns: colunas, rows: dados };
  };

  return (
    <MolduraGrafico {...props} semDados={dados.length === 0} itensLegenda={itens} aoAlternarSerie={(c) => alternar(c, itens.length)} table={tabela}>
      {(largura) => <PlanoDispersao {...props} width={largura} ocultas={ocultas} />}
    </MolduraGrafico>
  );
}

function PlanoDispersao({
  title: titulo,
  description: descricao,
  height: altura = 280,
  data: dados,
  xAxis: eixoX,
  yAxis: eixoY,
  xKey: chaveX,
  yKey: chaveY,
  labelKey: chaveRotulo,
  accentKey: chaveDestaque,
  regression: regressao,
  animation: animacao,
  width: largura,
  ocultas,
}: ScatterChartProps & { width: number; ocultas: ReadonlySet<string> }) {
  const idioma = useLanguage();
  const tgp = useTextosGrafico();
  const todos: Ponto[] = [];
  dados.forEach((d, indice) => {
    const x = lerNumero(d[chaveX]);
    const y = lerNumero(d[chaveY]);
    if (x === null || y === null) return;
    todos.push({ index: indice, x, y, featured: !!(chaveDestaque && d[chaveDestaque]), label: chaveRotulo ? String(d[chaveRotulo] ?? '') : interpolate(tgp.pontoN, { n: indice + 1 }) });
  });
  // o teclado anda da esquerda para a direita
  todos.sort((a, b) => a.x - b.x || a.y - b.y);
  const visiveis = todos.filter((p) => !ocultas.has(p.featured ? 'destaque' : 'pontos'));
  const { ativo, setAtivo, aoTeclar } = usePontoAtivo(visiveis.length);
  const [focado, setFocado] = useState(false);
  const reta = regressao ? linearRegression(todos) : null;

  const tituloX = tituloDoEixo(eixoX);
  const tituloY = tituloDoEixo(eixoY);
  const topo = tituloY ? 24 : 10;
  const baixo = tituloX ? 42 : 26;
  const y0 = topo;
  const y1 = altura - baixo;
  const domY = dominioDoEixo(
    todos.map((p) => p.y),
    eixoY,
    Math.max(2, Math.round((y1 - y0) / 50)),
    false,
  );
  const rotulosY = domY.passos.map((p) => formatarPasso(p, eixoY));
  const x0 = Math.max(28, Math.max(...rotulosY.map((r) => larguraTexto(r))) + 12);
  const x1 = largura - 12;
  const domX = dominioDoEixo(
    todos.map((p) => p.x),
    eixoX,
    Math.max(2, Math.floor((x1 - x0) / 80)),
    false,
  );
  const escX = escalaLinear(domX, x0, x1);
  const escY = escalaLinear(domY, y1, y0);

  const detalhe = (p: Ponto): LinhaDetalhe[] => [
    { key: 'x', label: eixoX?.label ?? chaveX, color: p.featured ? 'var(--chart-2)' : 'var(--chart-1)', shape: 'point', value: formatarValor(p.x, eixoX) },
    { key: 'y', label: eixoY?.label ?? chaveY, color: p.featured ? 'var(--chart-2)' : 'var(--chart-1)', shape: 'point', value: formatarValor(p.y, eixoY) },
  ];

  const maisPerto = (e: PointerEvent<HTMLDivElement>): number | null => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    let melhor: number | null = null;
    let dist = 32 * 32;
    visiveis.forEach((p, i) => {
      const d = (escX(p.x) - px) ** 2 + (escY(p.y) - py) ** 2;
      if (d < dist) {
        dist = d;
        melhor = i;
      }
    });
    return melhor;
  };

  // reta presa ao retângulo do gráfico
  let segmento: [number, number, number, number] | null = null;
  if (reta && !ocultas.has('regressao')) {
    const yDe = (x: number) => reta.slope * x + reta.intercept;
    const xDe = (y: number) => (y - reta.intercept) / reta.slope;
    let xa = domX.from;
    let xb = domX.until;
    if (reta.slope !== 0) {
      const xMin = xDe(domY.from);
      const xMax = xDe(domY.until);
      xa = Math.max(xa, Math.min(xMin, xMax));
      xb = Math.min(xb, Math.max(xMin, xMax));
    }
    if (xb > xa) segmento = [escX(xa), escY(yDe(xa)), escX(xb), escY(yDe(xb))];
  }
  const duas = (v: number) => numberFormat(idioma, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
  const estat = reta ? `r = ${duas(reta.r)} · r² = ${duas(reta.r2)} · n = ${reta.n}` : '';
  const p = ativo === null ? null : visiveis[ativo];

  return (
    <>
      <div
        className="kl-chart-plot"
        role="img"
        aria-label={[titulo, descricao, estat].filter(Boolean).join('. ')}
        tabIndex={0}
        onPointerMove={(e) => setAtivo(maisPerto(e))}
        onPointerDown={(e) => setAtivo(maisPerto(e))}
        onPointerLeave={() => !focado && setAtivo(null)}
        onKeyDown={aoTeclar}
        onFocus={() => {
          setFocado(true);
          if (ativo === null && visiveis.length) setAtivo(0);
        }}
        onBlur={() => {
          setFocado(false);
          setAtivo(null);
        }}
      >
        <svg className="kl-chart-svg" width={largura} height={altura} aria-hidden="true">
          {domY.passos.map((v, i) => (
            <g key={`y${v}`}>
              <line className="kl-chart-grid" x1={x0} x2={x1} y1={escY(v)} y2={escY(v)} />
              <text className="kl-chart-text" x={x0 - 6} y={escY(v) + 4} textAnchor="end">
                {rotulosY[i]}
              </text>
            </g>
          ))}
          {domX.passos.map((v, i) => {
            const texto = formatarPasso(v, eixoX);
            return (
              <g key={`x${v}`}>
                <line className="kl-chart-grid" x1={escX(v)} x2={escX(v)} y1={y0} y2={y1} />
                <text className="kl-chart-text" x={escX(v)} y={y1 + 17} textAnchor={i === domX.passos.length - 1 ? 'end' : 'middle'}>
                  {texto}
                </text>
              </g>
            );
          })}
          <line className="kl-chart-axis" x1={x0} x2={x1} y1={y1} y2={y1} />
          <line className="kl-chart-axis" x1={x0} x2={x0} y1={y0} y2={y1} />
          {domY.from < 0 && domY.until > 0 && <line className="kl-chart-zero" x1={x0} x2={x1} y1={escY(0)} y2={escY(0)} />}
          {tituloY && (
            <text className="kl-chart-text kl-chart-text--axis" x={0} y={12}>
              {tituloY}
            </text>
          )}
          {tituloX && (
            <text className="kl-chart-text kl-chart-text--axis" x={x1} y={altura - 4} textAnchor="end">
              {tituloX}
            </text>
          )}
          {segmento && <line className="kl-chart-ref kl-chart-regression kl-chart-after" x1={segmento[0]} y1={segmento[1]} x2={segmento[2]} y2={segmento[3]} />}
          {visiveis.map((v, i) => (
            <circle
              key={v.index}
              className="kl-chart-dot kl-chart-dot-scatter"
              // na entrada animada, os pontos surgem da esquerda para a direita
              style={animacao ? { animationDelay: `${Math.round((i / Math.max(1, visiveis.length - 1)) * 350)}ms` } : undefined}
              cx={escX(v.x)}
              cy={escY(v.y)}
              r={i === ativo ? 6 : v.featured ? 5 : 4.5}
              fill={v.featured ? 'var(--chart-2)' : 'var(--chart-1)'}
            />
          ))}
          {estat && !ocultas.has('regressao') && (
            <text className="kl-chart-stats kl-chart-after" x={x1 - 4} y={y0 + 14} textAnchor="end">
              {estat}
            </text>
          )}
        </svg>
        {p && <CaixaDetalhes x={escX(p.x)} y={Math.max(4, Math.min(altura - 80, escY(p.y) - 30))} width={largura} title={p.label} rows={detalhe(p)} />}
      </div>
      <div className="kl-sr" aria-live="polite">
        {p ? textoDetalhe(p.label, detalhe(p)) : ''}
      </div>
    </>
  );
}
