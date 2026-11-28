import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import type { Column } from '../Table/Table';
import { formatarValor, larguraTexto } from './scales';
import { MolduraGrafico, useTextosGrafico } from './ChartFrame';
import type { ChartDatum, ChartBaseProps, ChartValue } from './types';
import './Heatmap.css';

export interface HeatmapCell {
  row: string | number;
  column: string | number;
  value: ChartValue;
}

export interface HeatmapProps extends Omit<ChartBaseProps, 'legend'> {
  /** Rótulos das linhas, de cima para baixo (ex.: anos). */
  rows: Array<string | number>;
  /** Rótulos das colunas, da esquerda para a direita (ex.: meses). */
  columns: Array<string | number>;
  values: HeatmapCell[];
  /** Padrão: o menor valor. */
  min?: number;
  /** Padrão: o maior valor. */
  max?: number;
  format?: (valor: number) => string;
  unit?: string;
  /** Padrão `true`: barra com a escala de cores abaixo da grade. */
  scaleLegend?: boolean;
  /** Cabeçalho da coluna das linhas na tabela do "Ver dados". Padrão: "Linha". */
  rowsLabel?: string;
}

const PASSOS = 5;
const chave = (l: string | number, c: string | number) => `${l}\u0000${c}`;

/** Grade de células coloridas pela escala sequencial (`--chart-seq-1` a `--chart-seq-5`). */
export function Heatmap(props: HeatmapProps) {
  const tg = useTextosGrafico();
  const { rows: linhas, columns: colunas, values: valores, format: formatar, unit: unidade, rowsLabel: rotuloLinhas = tg.linha } = props;
  const mapa = new Map(valores.map((v) => [chave(v.row, v.column), v.value]));
  const eixo = { format: formatar, unit: unidade };

  const tabela = () => {
    const cols: Column<ChartDatum>[] = [
      { field: '__linha', label: rotuloLinhas },
      ...colunas.map((c, i) => ({
        field: `c${i}`,
        label: String(c),
        align: 'right' as const,
        format: (v: unknown) => formatarValor(typeof v === 'number' ? v : null, { format: formatar }),
      })),
    ];
    const registros = linhas.map((l) => {
      const r: ChartDatum = { __linha: String(l) };
      colunas.forEach((c, i) => (r[`c${i}`] = mapa.get(chave(l, c)) ?? null));
      return r;
    });
    return { columns: cols, rows: registros };
  };

  return (
    <MolduraGrafico {...props} legend={false} semDados={!linhas.length || !colunas.length} table={tabela}>
      {(largura) => <GradeCalor {...props} width={largura} mapa={mapa} axis={eixo} />}
    </MolduraGrafico>
  );
}

function GradeCalor({
  title: titulo,
  description: descricao,
  height: altura = 280,
  rows: linhas,
  columns: colunas,
  min: minimo,
  max: maximo,
  scaleLegend: legendaEscala = true,
  animation: animacao,
  width: largura,
  mapa,
  axis: eixo,
}: HeatmapProps & { width: number; mapa: Map<string, ChartValue>; axis: { format?: (v: number) => string; unit?: string } }) {
  const [ativo, setAtivo] = useState<[number, number] | null>(null);
  const numeros = [...mapa.values()].filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const min = minimo ?? (numeros.length ? Math.min(...numeros) : 0);
  const max = maximo ?? (numeros.length ? Math.max(...numeros) : 1);
  const temFalha = linhas.some((l) => colunas.some((c) => {
    const v = mapa.get(chave(l, c));
    return v === null || v === undefined;
  }));
  const passo = (v: number) => (max === min ? PASSOS : Math.min(PASSOS, Math.max(1, Math.floor(((v - min) / (max - min)) * PASSOS) + 1)));
  const valorEm = (i: number, j: number): ChartValue => mapa.get(chave(linhas[i], colunas[j])) ?? null;
  const detalhe = ativo ? `${linhas[ativo[0]]} · ${colunas[ativo[1]]}: ${formatarValor(valorEm(ativo[0], ativo[1]), eixo)}` : '';

  const aoTeclar = (e: KeyboardEvent) => {
    const [i, j] = ativo ?? [0, 0];
    const mover: Record<string, [number, number]> = {
      ArrowUp: [i - 1, j],
      ArrowDown: [i + 1, j],
      ArrowLeft: [i, j - 1],
      ArrowRight: [i, j + 1],
      Home: [i, 0],
      End: [i, colunas.length - 1],
    };
    if (e.key === 'Escape') return setAtivo(null);
    const alvo = mover[e.key];
    if (!alvo) return;
    e.preventDefault();
    setAtivo([Math.min(linhas.length - 1, Math.max(0, alvo[0])), Math.min(colunas.length - 1, Math.max(0, alvo[1]))]);
  };

  // rótulos das colunas que não cabem: um a cada N, sem encavalar
  const larguraRotulos = Math.max(...linhas.map((l) => larguraTexto(String(l)))) + 8;
  const larguraColuna = (largura - larguraRotulos) / Math.max(1, colunas.length);
  const maiorColuna = Math.max(...colunas.map((c) => larguraTexto(String(c))));
  const cadaN = Math.max(1, Math.ceil((maiorColuna + 4) / Math.max(1, larguraColuna)));

  const estilo = { '--mapa-colunas': colunas.length, maxHeight: `${altura}px` } as CSSProperties;

  return (
    <div className="kl-chart-map">
      <div
        className="kl-chart-map-scroll"
        style={estilo}
        role="img"
        aria-label={descricao ? `${titulo}. ${descricao}` : titulo}
        tabIndex={0}
        onKeyDown={aoTeclar}
        onFocus={() => !ativo && setAtivo([0, 0])}
        onBlur={() => setAtivo(null)}
        onPointerLeave={() => setAtivo(null)}
      >
        <div className="kl-chart-map-grid" aria-hidden="true">
          <div className="kl-chart-map-corner" />
          {colunas.map((c, j) => (
            <div key={`c${c}`} className="kl-chart-map-col">
              {j % cadaN === 0 ? c : ''}
            </div>
          ))}
          {linhas.map((l, i) => (
            <div key={`l${l}`} className="kl-chart-map-row">
              <div className="kl-chart-map-label">{l}</div>
              {colunas.map((c, j) => {
                const v = valorEm(i, j);
                const sem = v === null;
                return (
                  <div
                    key={`${l}-${c}`}
                    className={cx('kl-chart-map-cell', sem && 'is-sem-dado', ativo?.[0] === i && ativo?.[1] === j && 'is-ativa')}
                    style={{
                      ...(sem ? undefined : { background: `var(--chart-seq-${passo(v)})` }),
                      // na entrada animada, as linhas surgem de cima para baixo
                      ...(animacao ? { animationDelay: `${Math.min(i * 25, 450)}ms` } : undefined),
                    }}
                    onPointerEnter={() => setAtivo([i, j])}
                    onPointerDown={() => setAtivo([i, j])}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="kl-chart-map-footer">
        <span className="kl-chart-map-detail" aria-live="polite">
          {detalhe}
        </span>
        {legendaEscala && (
          <span className="kl-chart-map-scale">
            <span>{formatarValor(min, eixo)}</span>
            <span className="kl-chart-map-colors" aria-hidden="true">
              {Array.from({ length: PASSOS }, (_, k) => (
                <span key={k} style={{ background: `var(--chart-seq-${k + 1})` }} />
              ))}
            </span>
            <span>{formatarValor(max, eixo)}</span>
            {temFalha && (
              <span className="kl-chart-map-error">
                <span className="kl-chart-map-cell is-sem-dado" aria-hidden="true" />
                sem dado
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
