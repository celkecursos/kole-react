import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Skeleton } from '../Skeleton/Skeleton';
import { Table, type Column } from '../Table/Table';
import { EmptyState } from '../EmptyState/EmptyState';
import { usarIdiomaGrafico } from './scales';
import type { ChartDatum, ChartBaseProps } from './types';
import './ChartFrame.css';
import { useLanguage, useMessages } from '../../i18n/context';
import { interpolate } from '../../i18n/languages';

export type FormaLegenda = 'line' | 'bar' | 'point';

export interface ItemLegenda {
  key: string;
  label: string;
  color: string;
  shape: FormaLegenda;
  dashed?: boolean;
  visible: boolean;
}

export interface TabelaGrafico {
  columns: Column<ChartDatum>[];
  rows: ChartDatum[];
}

interface MolduraGraficoProps extends ChartBaseProps {
  semDados: boolean;
  itensLegenda?: ItemLegenda[];
  aoAlternarSerie?: (chave: string) => void;
  /** Montada só quando a pessoa pede a tabela. */
  table: () => TabelaGrafico;
  /** Texto abaixo do gráfico (ex.: estatística calculada pelo app). */
  rating?: ReactNode;
  /** O gráfico em si, desenhado na largura do container. */
  children: (largura: number) => ReactNode;
}

/** Largura do elemento, acompanhando o container (o SVG é redesenhado, não esticado). */
export function useLargura<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [largura, setLargura] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => setLargura(Math.floor(el.clientWidth));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, largura] as const;
}

/** Amostra da legenda e da caixa de detalhes: traço (linha), quadrado (barra) ou círculo (ponto). */
export function Amostra({ color: cor, forma, dashed: tracejada }: { color: string; forma: FormaLegenda; dashed?: boolean }) {
  return (
    <svg className="kl-chart-swatch" width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
      {forma === 'line' ? (
        <line x1="1" y1="5" x2="15" y2="5" stroke={cor} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={tracejada ? '3 3' : undefined} />
      ) : forma === 'point' ? (
        <circle cx="8" cy="5" r="4" fill={cor} />
      ) : (
        <rect x="3" y="0" width="10" height="10" rx="2" fill={cor} />
      )}
    </svg>
  );
}

/**
 * Interno: os textos dos gráficos no idioma ativo. Também registra o idioma
 * para as funções puras de `escalas.ts` (números e datas dos eixos).
 */
export function useTextosGrafico() {
  usarIdiomaGrafico(useLanguage());
  return useMessages().grafico;
}

/** Esqueleto comum dos gráficos: título, legenda, ver dados, carregando e vazio. */
export function MolduraGrafico({
  title: titulo,
  height: altura = 280,
  legend: legenda = true,
  loading: carregando,
  emptyText: textoVazioProp,
  viewData: verDados = true,
  animation: animacao,
  className,
  semDados,
  itensLegenda = [],
  aoAlternarSerie,
  table: tabela,
  rating: nota,
  children,
}: MolduraGraficoProps) {
  const tg = useTextosGrafico();
  const textoVazio = textoVazioProp ?? tg.semDados;
  const [comoTabela, setComoTabela] = useState(false);
  const [area, largura] = useLargura<HTMLDivElement>();
  const mostrarLegenda = legenda && itensLegenda.length > 1 && !carregando && !semDados && !comoTabela;
  const t = comoTabela && !carregando && !semDados ? tabela() : null;

  return (
    <figure className={cx('kl-chart', animacao && 'kl-chart--animated', className)}>
      <div className="kl-chart-top">
        <figcaption className="kl-chart-title">{titulo}</figcaption>
        {verDados && !carregando && !semDados && (
          <Button
            label={comoTabela ? tg.verGrafico : tg.verDados}
            icon={comoTabela ? 'chart-column' : 'table'}
            appearance="text"
            severity="secondary"
            size="small"
            pressed={comoTabela}
            onClick={() => setComoTabela((v) => !v)}
          />
        )}
      </div>
      {mostrarLegenda && (
        <div className="kl-chart-legend" role="group" aria-label={interpolate(tg.series, { titulo })}>
          {itensLegenda.map((item) => (
            <button
              key={item.key}
              type="button"
              className={cx('kl-chart-legend-item', !item.visible && 'is-oculta')}
              aria-pressed={item.visible}
              title={item.visible ? tg.esconderSerie : tg.mostrarSerie}
              onClick={() => aoAlternarSerie?.(item.key)}
            >
              <Amostra color={item.color} forma={item.shape} dashed={item.dashed} />
              {item.label}
            </button>
          ))}
        </div>
      )}
      <div ref={area} className="kl-chart-area">
        {carregando ? (
          <Skeleton height={`${altura}px`} />
        ) : semDados ? (
          <EmptyState title={textoVazio} icon="chart-column" />
        ) : t ? (
          <Table label={titulo} columns={t.columns} rows={t.rows} appearance="grid" />
        ) : (
          largura > 0 && children(largura)
        )}
      </div>
      {nota && !carregando && !semDados && <p className="kl-chart-note">{nota}</p>}
    </figure>
  );
}

/** Legenda: esconde/mostra uma série, mas nunca a última visível (o gráfico ficaria em branco). */
export function useSeriesOcultas() {
  const [ocultas, setOcultas] = useState<ReadonlySet<string>>(new Set());
  const alternar = useCallback((chave: string, total: number) => {
    setOcultas((atual) => {
      const nova = new Set(atual);
      if (nova.has(chave)) nova.delete(chave);
      else if (total - nova.size > 1) nova.add(chave);
      return nova;
    });
  }, []);
  return [ocultas, alternar] as const;
}

/** Ponto ativo da caixa de detalhes: mouse, toque e setas do teclado andam pelos itens. */
export function usePontoAtivo(total: number) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const aoTeclar = (e: KeyboardEvent) => {
    if (!total) return;
    const atual = ativo ?? -1;
    const proximo =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? Math.min(total - 1, atual + 1)
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? Math.max(0, atual < 0 ? 0 : atual - 1)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? total - 1
              : null;
    if (e.key === 'Escape') {
      setAtivo(null);
      return;
    }
    if (proximo === null) return;
    e.preventDefault();
    setAtivo(proximo);
  };
  return { ativo: ativo !== null && ativo < total ? ativo : null, setAtivo, aoTeclar };
}

export interface LinhaDetalhe {
  key: string;
  label: string;
  color: string;
  shape: FormaLegenda;
  value: string;
}

/** Caixa de detalhes, ao lado da posição `x` (vira para a esquerda na metade direita). */
export function CaixaDetalhes({ x, y = 8, width: largura, title: titulo, rows: linhas }: { x: number; y?: number; width: number; title: string; rows: LinhaDetalhe[] }) {
  const aDireita = x <= largura / 2;
  return (
    <div className="kl-chart-box" style={aDireita ? { left: x + 12, top: y } : { right: largura - x + 12, top: y }} aria-hidden="true">
      <div className="kl-chart-box-title">{titulo}</div>
      {linhas.map((l) => (
        <div key={l.key} className="kl-chart-box-row">
          <Amostra color={l.color} forma={l.shape} />
          <span className="kl-chart-box-label">{l.label}</span>
          <span className="kl-chart-box-value">{l.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Texto da caixa de detalhes para o leitor de tela (a caixa visual fica escondida dele). */
export function textoDetalhe(titulo: string, linhas: LinhaDetalhe[]): string {
  return [titulo, ...linhas.map((l) => `${l.label}: ${l.value}`)].join('. ');
}

/**
 * Recorte que revela o desenho da esquerda para a direita, na entrada animada
 * (linhas, áreas e pontos). O retângulo cobre o SVG todo: no fim da animação,
 * não corta nada.
 */
export function useRevelacao(animacao: boolean | undefined, largura: number, altura: number) {
  const id = `kl-chart-rev-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (!animacao) return { recorte: undefined, definicao: null };
  return {
    recorte: `url(#${id})`,
    definicao: (
      <defs>
        <clipPath id={id}>
          <rect className="kl-chart-reveal" x={0} y={-20} width={largura} height={altura + 40} />
        </clipPath>
      </defs>
    ),
  };
}

/** Cor padrão da série pela posição: `--chart-1`, `--chart-2`… */
export function corDaSerie(indice: number, cor?: string): string {
  return cor ?? `var(--chart-${(indice % 6) + 1})`;
}
