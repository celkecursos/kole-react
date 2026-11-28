import { useState, type PointerEvent, type ReactNode } from 'react';
import type { Column } from '../Table/Table';
import {
  dominioDoEixo,
  dominioRedondo,
  escalaBanda,
  escalaLinear,
  formatarPasso,
  formatarValor,
  larguraTexto,
  lerNumero,
  posicaoX,
  rotulosACadaN,
  rotulosDoEixoX,
  rotulosQueCabem,
  type EscalaLinear,
} from './scales';
import {
  CaixaDetalhes,
  MolduraGrafico,
  corDaSerie,
  textoDetalhe,
  usePontoAtivo,
  useRevelacao,
  useSeriesOcultas,
  type ItemLegenda,
  type LinhaDetalhe,
  useTextosGrafico,
} from './ChartFrame';
import type {
  ChartDatum,
  ChartAxis,
  ChartXAxis,
  ChartBand,
  ChartBaseProps,
  ChartReference,
  ChartSeries,
  ChartValue,
} from './types';
import { useLanguage } from '../../i18n/context';
import { numberFormat, interpolate } from '../../i18n/languages';

export interface SerieCartesiana extends ChartSeries {
  type: 'line' | 'bar';
}

export interface CartesianoProps extends ChartBaseProps {
  data: ChartDatum[];
  xAxis: ChartXAxis;
  yAxis?: ChartAxis;
  rightYAxis?: ChartAxis;
  series: SerieCartesiana[];
  orientation?: 'vertical' | 'horizontal';
  points?: boolean;
  area?: boolean;
  references?: ChartReference[];
  bands?: ChartBand[];
  diverging?: boolean;
  labelsOnBars?: boolean;
}

type Lado = 'left' | 'right';


/** "Vendas (mil R$)" · "Vendas" · "mil R$". */
function tituloDoEixo(eixo?: ChartAxis): string {
  if (!eixo) return '';
  if (eixo.label && eixo.unit) return `${eixo.label} (${eixo.unit})`;
  return eixo.label ?? eixo.unit ?? '';
}

/** SVG path with gaps at `null`s: each continuous stretch starts with an `M`. */
function caminho(pontos: Array<[number, number] | null>): string {
  let d = '';
  let novo = true;
  for (const p of pontos) {
    if (!p) {
      novo = true;
      continue;
    }
    d += `${novo ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    novo = false;
  }
  return d;
}

/** Continuous stretches (no `null`), for the area and for isolated points. */
function trechos(pontos: Array<[number, number] | null>): Array<Array<[number, number]>> {
  const lista: Array<Array<[number, number]>> = [];
  let atual: Array<[number, number]> = [];
  for (const p of pontos) {
    if (p) atual.push(p);
    else if (atual.length) {
      lista.push(atual);
      atual = [];
    }
  }
  if (atual.length) lista.push(atual);
  return lista;
}

/**
 * Category label in up to two lines of at most `max` px, breaking at
 * words. Only truncates (with "…") what doesn't fit even in two lines.
 */
function quebrarRotulo(texto: string, maximo: number): string[] {
  if (larguraTexto(texto) <= maximo) return [texto];
  const cabe = Math.max(2, Math.floor(maximo / larguraTexto('m')));
  const palavras = texto.split(' ');
  let primeira = '';
  while (palavras.length && larguraTexto(primeira ? `${primeira} ${palavras[0]}` : palavras[0]) <= maximo) {
    primeira = primeira ? `${primeira} ${palavras.shift()}` : (palavras.shift() ?? '');
  }
  if (!primeira) {
    const palavra = palavras.shift() ?? '';
    primeira = palavra.length > cabe ? `${palavra.slice(0, cabe - 1)}…` : palavra;
  }
  const resto = palavras.join(' ');
  if (!resto) return [primeira];
  return [primeira, resto.length > cabe ? `${resto.slice(0, cabe - 1)}…` : resto];
}

/** X-axis text that doesn't leave the SVG at the ends. */
function ancoraNaBorda(x: number, texto: string, largura: number): 'start' | 'middle' | 'end' {
  const meia = larguraTexto(texto) / 2;
  if (x - meia < 0) return 'start';
  if (x + meia > largura) return 'end';
  return 'middle';
}

/**
 * Shared engine of `LineChart`, `BarChart` and `ComboChart`: X axis by
 * category (bands), date or number, one or two Y axes, grouped bars and lines.
 */
export function Cartesiano(props: CartesianoProps) {
  const { data: dados, xAxis: eixoX, yAxis: eixoY, rightYAxis: eixoYDireito, series } = props;
  const tg = useTextosGrafico();
  const [ocultas, alternar] = useSeriesOcultas();
  const temDireito = !!eixoYDireito;
  const ladoDe = (s: SerieCartesiana): Lado => (!temDireito ? 'left' : (s.axis ?? (s.type === 'bar' ? 'left' : 'right')));
  const eixoDe = (lado: Lado) => (lado === 'right' ? eixoYDireito : eixoY);
  const { completos } = rotulosDoEixoX(
    dados.map((d) => d[eixoX.key]),
    eixoX,
  );

  const itensLegenda: ItemLegenda[] = series.map((s, i) => {
    const lado = ladoDe(s);
    const unidade = eixoDe(lado)?.unit;
    const sufixo = temDireito ? ` (${unidade ? `${unidade}, ` : ''}${interpolate(tg.eixo, { lado: lado === 'right' ? tg.eixoDireito : tg.eixoEsquerdo })})` : '';
    return {
      key: s.key,
      label: s.label + sufixo,
      color: props.diverging && s.type === 'bar' ? 'var(--chart-pos)' : corDaSerie(i, s.color),
      shape: s.type === 'bar' ? 'bar' : 'line',
      dashed: s.dashed,
      visible: !ocultas.has(s.key),
    };
  });

  const tabela = () => {
    const colunas: Column<ChartDatum>[] = [
      { field: '__x', label: eixoX.label ?? (eixoX.type === 'category' ? tg.categoria : eixoX.type === 'date' ? tg.data : tg.valor) },
      ...series.map((s) => {
        const eixo = eixoDe(ladoDe(s));
        return {
          field: s.key,
          label: eixo?.unit ? `${s.label} (${eixo.unit})` : s.label,
          align: 'right' as const,
          format: (v: unknown) => formatarValor(lerNumero(v), { ...eixo, unit: undefined }),
        };
      }),
    ];
    return { columns: colunas, rows: dados.map((d, i) => ({ ...d, __x: completos[i] })) };
  };

  return (
    <MolduraGrafico
      {...props}
      semDados={dados.length === 0 || series.length === 0}
      itensLegenda={itensLegenda}
      aoAlternarSerie={(chave) => alternar(chave, series.length)}
      table={tabela}
    >
      {(largura) => <Plano {...props} width={largura} ocultas={ocultas} ladoDe={ladoDe} completos={completos} />}
    </MolduraGrafico>
  );
}

interface PlanoProps extends CartesianoProps {
  width: number;
  ocultas: ReadonlySet<string>;
  ladoDe: (s: SerieCartesiana) => Lado;
  completos: string[];
}

function Plano({
  title: titulo,
  description: descricao,
  height: alturaPedida = 280,
  data: dados,
  xAxis: eixoX,
  yAxis: eixoY,
  rightYAxis: eixoYDireito,
  series,
  orientation: orientacao = 'vertical',
  points: pontos,
  area,
  references: referencias = [],
  bands: faixas = [],
  diverging: divergente,
  labelsOnBars: rotulosNasBarras,
  animation: animacao,
  width: largura,
  ocultas,
  ladoDe,
  completos,
}: PlanoProps) {
  const idioma = useLanguage();
  const n = dados.length;
  const { ativo, setAtivo, aoTeclar } = usePontoAtivo(n);
  const [focado, setFocado] = useState(false);
  const horizontal = orientacao === 'horizontal';
  const indiceCor = new Map(series.map((s, i) => [s.key, i]));
  const visiveis = series.filter((s) => !ocultas.has(s.key));
  const barras = visiveis.filter((s) => s.type === 'bar');
  const linhas = visiveis.filter((s) => s.type === 'line');
  const usaBanda = horizontal || series.some((s) => s.type === 'bar') || eixoX.type === 'category';
  const eixoDe = (lado: Lado) => (lado === 'right' ? eixoYDireito : eixoY);
  const valor = (s: ChartSeries, i: number): ChartValue => lerNumero(dados[i][s.key]);
  const corDe = (s: SerieCartesiana, v?: ChartValue) =>
    divergente && s.type === 'bar' ? (v !== null && v !== undefined && v < 0 ? 'var(--chart-neg)' : 'var(--chart-pos)') : corDaSerie(indiceCor.get(s.key) ?? 0, s.color);
  const { curtos } = rotulosDoEixoX(
    dados.map((d) => d[eixoX.key]),
    eixoX,
  );

  // ---- value axis domains ----
  const valoresDo = (lado: Lado) => {
    const v: number[] = [];
    for (const s of visiveis) {
      if (ladoDe(s) !== lado) continue;
      for (let i = 0; i < n; i++) {
        const x = valor(s, i);
        if (x !== null) v.push(x);
      }
    }
    for (const r of referencias) if ((r.axis ?? 'left') === lado) v.push(r.value);
    return v;
  };
  const primeiraLinha = linhas[0];
  const comZero = (lado: Lado) => barras.some((s) => ladoDe(s) === lado) || (!!area && !!primeiraLinha && ladoDe(primeiraLinha) === lado);

  const tituloEsq = tituloDoEixo(eixoY);
  const tituloDir = tituloDoEixo(eixoYDireito);
  const topo = tituloEsq || tituloDir ? 24 : 10;
  // categories on the X axis: a name that doesn't fit on one line wraps to two, instead of
  // disappearing (skipping names hides which category each bar is); dates and numbers skip
  const passoEstimado = (largura - 90) / Math.max(1, n);
  const quebrados =
    !horizontal && eixoX.type === 'category' && curtos.some((c) => larguraTexto(c) > passoEstimado - 6)
      ? curtos.map((c) => quebrarRotulo(c, passoEstimado - 6))
      : null;
  // below ~3 letters per band, not even abbreviated is readable: then skip names, as with dates
  const quebraCabe = !!quebrados && passoEstimado >= larguraTexto('mmm') + 6;
  const baixo = quebraCabe ? 40 : 26;
  // ranking: a long label wraps to two lines, and the band grows to fit
  const limiteRotulo = largura * 0.5 - 12;
  const rotulosCat = horizontal ? curtos.map((c) => quebrarRotulo(c, limiteRotulo)) : [];
  const quebrou = rotulosCat.some((r) => r.length > 1);
  const altura = horizontal ? Math.max(alturaPedida, n * (quebrou ? 36 : 24) + topo + baixo) : alturaPedida;
  const alvoY = Math.max(2, Math.round((altura - topo - baixo) / 50));

  let x0: number;
  let x1: number;
  const y0 = topo;
  const y1 = altura - baixo;
  let escE: EscalaLinear;
  let escD: EscalaLinear | null = null;
  const rotuloE: string[] = [];

  if (horizontal) {
    const maiorCat = Math.max(0, ...rotulosCat.flat().map((c) => larguraTexto(c)));
    x0 = Math.min(maiorCat + 12, largura * 0.5);
    const valores = valoresDo('left');
    const maiorValor = rotulosNasBarras ? Math.max(0, ...valores.map((v) => larguraTexto(formatarValor(v, { ...eixoY, unit: undefined })))) + 8 : 0;
    x1 = largura - Math.max(14, maiorValor);
    // fewer steps when the labels (e.g. "R$ 40.000") don't fit between them
    let alvo = Math.max(2, Math.floor((x1 - x0) / 60));
    let dom = dominioDoEixo(valores, eixoY, alvo, true);
    const largo = (d: typeof dom) => Math.max(...d.passos.map((p) => larguraTexto(formatarPasso(p, eixoY))));
    while (alvo > 2 && (x1 - x0) / Math.max(1, dom.passos.length - 1) < largo(dom) + 16) dom = dominioDoEixo(valores, eixoY, --alvo, true);
    escE = escalaLinear(dom, x0, x1);
  } else {
    const domE = dominioDoEixo(valoresDo('left'), eixoY, alvoY, comZero('left'));
    domE.passos.forEach((p) => rotuloE.push(formatarPasso(p, eixoY)));
    x0 = Math.max(28, Math.max(...rotuloE.map((r) => larguraTexto(r))) + 12);
    if (eixoYDireito) {
      const domD = dominioDoEixo(valoresDo('right'), eixoYDireito, alvoY, comZero('right'));
      const maior = Math.max(...domD.passos.map((p) => larguraTexto(formatarPasso(p, eixoYDireito))));
      x1 = largura - Math.max(28, maior + 12);
      escD = escalaLinear(domD, y1, y0);
    } else {
      x1 = largura - 12;
    }
    escE = escalaLinear(domE, y1, y0);
  }
  const escalaDo = (lado: Lado) => (lado === 'right' && escD ? escD : escE);
  /** Value 0 clamped to the domain: base of bars and area. */
  const base = (esc: EscalaLinear) => esc(Math.min(esc.until, Math.max(esc.from, 0)));

  // ---- category axis (X when vertical, Y when horizontal) ----
  const banda = horizontal ? escalaBanda(n, y0, y1, 0.25) : escalaBanda(n, x0, x1, barras.length ? 0.2 : 0);
  const xsLineares = !usaBanda ? dados.map((d) => posicaoX(d[eixoX.key], eixoX.type)) : [];
  const xsValidos = xsLineares.filter((v): v is number => v !== null);
  const escX = !usaBanda && xsValidos.length ? escalaLinear({ from: Math.min(...xsValidos), until: Math.max(...xsValidos), passos: [] }, x0, x1) : null;
  const posX = (i: number): number | null => {
    if (usaBanda) return banda.center(i);
    const v = xsLineares[i];
    return v === null || !escX ? null : escX.from === escX.until ? (x0 + x1) / 2 : escX(v);
  };

  const marcasX: Array<{ x: number; text: string; rows?: string[] }> = [];
  if (!horizontal) {
    if (quebraCabe && quebrados) {
      quebrados.forEach((l, i) => marcasX.push({ x: banda.center(i), text: curtos[i], rows: l }));
    } else if (usaBanda) {
      for (const i of rotulosACadaN(banda.step, curtos)) marcasX.push({ x: banda.center(i), text: curtos[i] });
    } else if (eixoX.type === 'number' && escX && !eixoX.format) {
      const passos = dominioRedondo(escX.from, escX.until, Math.max(2, Math.floor((x1 - x0) / 80))).passos.filter((p) => p >= escX.from && p <= escX.until);
      for (const p of passos) marcasX.push({ x: escX(p), text: numberFormat(idioma, { maximumFractionDigits: 2 }).format(p) });
    } else {
      const pos = dados.map((_, i) => posX(i) ?? -Infinity);
      for (const i of rotulosQueCabem(pos, curtos)) marcasX.push({ x: pos[i], text: curtos[i] });
    }
  }

  // ---- shaded bands on the X axis ----
  const indicePorValor = (v: string | number) => dados.findIndex((d) => String(d[eixoX.key]) === String(v));
  const retFaixas = horizontal
    ? []
    : faixas.flatMap((f) => {
        let a: number | null;
        let b: number | null;
        if (usaBanda) {
          const i = indicePorValor(f.from);
          const j = indicePorValor(f.until);
          if (i < 0 || j < 0) return [];
          a = banda.center(Math.min(i, j)) - banda.step / 2;
          b = banda.center(Math.max(i, j)) + banda.step / 2;
        } else {
          const pa = posicaoX(f.from, eixoX.type);
          const pb = posicaoX(f.until, eixoX.type);
          if (pa === null || pb === null || !escX) return [];
          a = Math.max(x0, Math.min(escX(pa), escX(pb)));
          b = Math.min(x1, Math.max(escX(pa), escX(pb)));
          if (b <= a) return [];
        }
        return [{ x: a, w: b - a, rotulo: f.label }];
      });

  // ---- details box ----
  const linhasDetalhe = (i: number): LinhaDetalhe[] =>
    visiveis.map((s) => {
      const v = valor(s, i);
      return { key: s.key, label: s.label, color: corDe(s, v), shape: s.type === 'bar' ? 'bar' : 'line', value: formatarValor(v, eixoDe(ladoDe(s))) };
    });

  const indiceNoPonteiro = (e: PointerEvent<HTMLDivElement>): number | null => {
    if (!n) return null;
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (horizontal) return py < y0 || py > y1 ? null : banda.index(py);
    if (px < x0 - 4 || px > x1 + 4) return null;
    if (usaBanda) return banda.index(px);
    let melhor = -1;
    let dist = Infinity;
    for (let i = 0; i < n; i++) {
      const x = posX(i);
      if (x === null) continue;
      const d = Math.abs(x - px);
      if (d < dist) {
        dist = d;
        melhor = i;
      }
    }
    return melhor < 0 ? null : melhor;
  };

  // horizontal value axis: on narrow screens, only the labels that fit (the grid stays whole)
  const passosVisiveis = new Set(
    horizontal
      ? rotulosQueCabem(
          escE.passos.map((p) => escE(p)),
          escE.passos.map((p) => formatarPasso(p, eixoY)),
        )
      : [],
  );
  const marcarPontos = pontos ?? n <= 60;
  const nome = descricao ? `${titulo}. ${descricao}` : titulo;
  const desenhos: ReactNode[] = [];
  // lines, areas and points: revealed together by the clip on the animated entrance
  const tracos: ReactNode[] = [];
  const { recorte, definicao } = useRevelacao(animacao, largura, altura);

  // barras
  if (barras.length) {
    const k = barras.length;
    const cada = banda.width / k;
    const folga = k > 1 ? Math.min(2, cada * 0.15) : 0;
    barras.forEach((s, j) => {
      const esc = escalaDo(ladoDe(s));
      const b0 = base(esc);
      for (let i = 0; i < n; i++) {
        const v = valor(s, i);
        if (v === null) continue;
        const pv = esc(v);
        const fim = Math.min(b0, pv);
        const tam = Math.abs(pv - b0);
        const inicio = banda.start(i) + j * cada + folga / 2;
        const grossura = Math.max(1, cada - folga);
        const cor = corDe(s, v);
        desenhos.push(
          horizontal ? (
            <rect key={`b${s.key}${i}`} className={v < 0 ? 'kl-chart-bar is-neg' : 'kl-chart-bar'} x={Math.min(b0, pv)} y={inicio} width={tam} height={grossura} rx={1.5} fill={cor} />
          ) : (
            <rect key={`b${s.key}${i}`} className={v < 0 ? 'kl-chart-bar is-neg' : 'kl-chart-bar'} x={inicio} y={fim} width={grossura} height={tam} rx={1.5} fill={cor} />
          ),
        );
        if (rotulosNasBarras) {
          const texto = formatarValor(v, { ...eixoDe(ladoDe(s)), unit: undefined });
          if (horizontal) {
            desenhos.push(
              <text key={`r${s.key}${i}`} className="kl-chart-text kl-chart-after" x={v < 0 ? pv - 4 : pv + 4} y={inicio + grossura / 2 + 4} textAnchor={v < 0 ? 'end' : 'start'}>
                {texto}
              </text>,
            );
          } else if (larguraTexto(texto) <= cada + 6) {
            desenhos.push(
              <text key={`r${s.key}${i}`} className="kl-chart-text kl-chart-after" x={inicio + grossura / 2} y={v < 0 ? pv + 14 : pv - 4} textAnchor="middle">
                {texto}
              </text>,
            );
          }
        }
      }
    });
  }

  // lines (with an area below the first one, and points)
  linhas.forEach((s) => {
    const esc = escalaDo(ladoDe(s));
    const cor = corDe(s);
    const pts = dados.map((_, i): [number, number] | null => {
      const v = valor(s, i);
      const x = posX(i);
      return v === null || x === null ? null : [x, esc(v)];
    });
    if (area && s === primeiraLinha) {
      const b0 = base(esc);
      trechos(pts).forEach((t, k) => {
        if (t.length < 2) return;
        const d = `${caminho(t)}L${t[t.length - 1][0].toFixed(1)} ${b0.toFixed(1)}L${t[0][0].toFixed(1)} ${b0.toFixed(1)}Z`;
        tracos.push(<path key={`a${s.key}${k}`} className="kl-chart-area-series" d={d} fill={cor} />);
      });
    }
    tracos.push(
      <path key={`l${s.key}`} className="kl-chart-row" d={caminho(pts)} stroke={cor} strokeDasharray={s.dashed ? '6 4' : undefined} />,
    );
    // a point without neighbors (between two `null`s) doesn't become a stroke: always marked
    trechos(pts).forEach((t, k) => {
      if (marcarPontos || t.length === 1)
        t.forEach(([x, y], m) => tracos.push(<circle key={`p${s.key}${k}-${m}`} className="kl-chart-dot" cx={x} cy={y} r={3} fill={cor} />));
    });
  });

  const xAtivo = ativo === null ? null : horizontal ? null : posX(ativo);

  return (
    <>
    <div
      className="kl-chart-plot"
      role="img"
      aria-label={nome}
      tabIndex={0}
      onPointerMove={(e) => setAtivo(indiceNoPonteiro(e))}
      onPointerDown={(e) => setAtivo(indiceNoPonteiro(e))}
      onPointerLeave={() => !focado && setAtivo(null)}
      onKeyDown={aoTeclar}
      onFocus={() => {
        setFocado(true);
        if (ativo === null) setAtivo(0);
      }}
      onBlur={() => {
        setFocado(false);
        setAtivo(null);
      }}
    >
      <svg className={horizontal ? 'kl-chart-svg kl-chart-svg--horizontal' : 'kl-chart-svg'} width={largura} height={altura} aria-hidden="true">
        {definicao}
        {retFaixas.map((f, i) => (
          <g key={`f${i}`}>
            <rect className="kl-chart-band" x={f.x} y={y0} width={f.w} height={y1 - y0} />
            {f.rotulo && (
              <text className="kl-chart-text kl-chart-text--background" x={f.x + 4} y={y0 + 13}>
                {f.rotulo}
              </text>
            )}
          </g>
        ))}

        {/* highlight of the active category, behind the data */}
        {ativo !== null && usaBanda && (
          horizontal ? (
            <rect className="kl-chart-crosshair-band" x={x0} y={banda.center(ativo) - banda.step / 2} width={x1 - x0} height={banda.step} />
          ) : (
            <rect className="kl-chart-crosshair-band" x={banda.center(ativo) - banda.step / 2} y={y0} width={banda.step} height={y1 - y0} />
          )
        )}

        {/* value axis grid and labels */}
        {horizontal
          ? escE.passos.map((p, i) => (
              <g key={`g${p}`}>
                <line className="kl-chart-grid" x1={escE(p)} x2={escE(p)} y1={y0} y2={y1} />
                {passosVisiveis.has(i) && (
                  <text className="kl-chart-text" x={escE(p)} y={y1 + 17} textAnchor={ancoraNaBorda(escE(p), formatarPasso(p, eixoY), largura)}>
                    {formatarPasso(p, eixoY)}
                  </text>
                )}
              </g>
            ))
          : escE.passos.map((p, i) => (
              <g key={`g${p}`}>
                <line className="kl-chart-grid" x1={x0} x2={x1} y1={escE(p)} y2={escE(p)} />
                <text className="kl-chart-text" x={x0 - 6} y={escE(p) + 4} textAnchor="end">
                  {rotuloE[i]}
                </text>
              </g>
            ))}
        {escD?.passos.map((p) => (
          <text key={`d${p}`} className="kl-chart-text" x={x1 + 6} y={escD(p) + 4}>
            {formatarPasso(p, eixoYDireito)}
          </text>
        ))}
        {tituloEsq && (
          <text className="kl-chart-text kl-chart-text--axis" x={0} y={12}>
            {tituloEsq}
          </text>
        )}
        {tituloDir && (
          <text className="kl-chart-text kl-chart-text--axis" x={largura} y={12} textAnchor="end">
            {tituloDir}
          </text>
        )}

        {/* category axis */}
        {horizontal ? (
          <>
            <line className="kl-chart-axis" x1={x0} x2={x0} y1={y0} y2={y1} />
            {rotulosCat.map((linhasRotulo, i) => (
              <text key={`c${i}`} className="kl-chart-text" x={x0 - 6} y={banda.center(i) + 4 - (linhasRotulo.length - 1) * 7} textAnchor="end">
                {linhasRotulo.map((l, k) => (
                  <tspan key={k} x={x0 - 6} dy={k === 0 ? 0 : 14}>
                    {l}
                  </tspan>
                ))}
              </text>
            ))}
          </>
        ) : (
          <>
            <line className="kl-chart-axis" x1={x0} x2={x1} y1={y1} y2={y1} />
            {marcasX.map((m, i) =>
              m.rows ? (
                <text key={`x${i}`} className="kl-chart-text" x={m.x} y={y1 + 17} textAnchor="middle">
                  {m.rows.map((l, k) => (
                    <tspan key={k} x={m.x} dy={k === 0 ? 0 : 14}>
                      {l}
                    </tspan>
                  ))}
                </text>
              ) : (
                <text key={`x${i}`} className="kl-chart-text" x={m.x} y={y1 + 17} textAnchor={ancoraNaBorda(m.x, m.text, largura)}>
                  {m.text}
                </text>
              ),
            )}
          </>
        )}

        {/* zero line: emphasized on diverging charts and when the axis crosses zero */}
        {(divergente || (escE.from < 0 && escE.until > 0)) &&
          (horizontal ? (
            <line className="kl-chart-zero" x1={escE(0)} x2={escE(0)} y1={y0} y2={y1} />
          ) : (
            <line className="kl-chart-zero" x1={x0} x2={x1} y1={escE(0)} y2={escE(0)} />
          ))}

        {desenhos}
        <g clipPath={recorte}>{tracos}</g>

        {referencias.map((r, i) => {
          const esc = escalaDo(r.axis ?? 'left');
          const p = esc(r.value);
          return horizontal ? (
            <g key={`ref${i}`} className="kl-chart-after">
              <line className="kl-chart-ref" x1={p} x2={p} y1={y0} y2={y1} />
              <text className="kl-chart-text kl-chart-text--background" x={p + 4} y={y0 - 4}>
                {r.label}
              </text>
            </g>
          ) : (
            <g key={`ref${i}`} className="kl-chart-after">
              <line className="kl-chart-ref" x1={x0} x2={x1} y1={p} y2={p} />
              <text className="kl-chart-text kl-chart-text--background" x={x1 - 4} y={p - 5} textAnchor="end">
                {r.label}
              </text>
            </g>
          );
        })}

        {xAtivo !== null && !usaBanda && <line className="kl-chart-crosshair" x1={xAtivo} x2={xAtivo} y1={y0} y2={y1} />}
        {ativo !== null &&
          xAtivo !== null &&
          linhas.map((s) => {
            const v = valor(s, ativo);
            return v === null ? null : (
              <circle key={`m${s.key}`} className="kl-chart-dot" cx={xAtivo} cy={escalaDo(ladoDe(s))(v)} r={4.5} fill={corDe(s)} />
            );
          })}
      </svg>

      {ativo !== null && (
        <CaixaDetalhes
          x={horizontal ? x1 : (xAtivo ?? x0)}
          y={horizontal ? Math.min(altura - 70, banda.center(ativo) + banda.step / 2 + 4) : y0}
          width={largura}
          title={completos[ativo]}
          rows={linhasDetalhe(ativo)}
        />
      )}
    </div>
    {/* outside the role="img", which hides its children from screen readers */}
    <div className="kl-sr" aria-live="polite">
      {ativo !== null ? textoDetalhe(completos[ativo], linhasDetalhe(ativo)) : ''}
    </div>
    </>
  );
}
