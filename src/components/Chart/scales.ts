import { dateFormat, numberFormat, type Language } from '../../i18n/languages';
import { getMessages } from '../../i18n/messages';
import { formatBrDate } from '../../utils/dates';
import { formatNumber } from '../../utils/text';
import type { ChartAxis, ChartXAxis, ChartValue } from './types';

/* ---------- idioma ---------- */

// O idioma da renderização: cada gráfico registra o do contexto antes de
// desenhar (há um idioma por app, então as funções puras daqui podem lê-lo).
let idioma: Language = 'pt-BR';

/** Interno: o gráfico registra o idioma ativo antes de desenhar. */
export function usarIdiomaGrafico(i: Language): void {
  idioma = i;
}

/* ---------- números ---------- */

const num = (v: number) => numberFormat(idioma, { maximumFractionDigits: 2 }).format(v);

/** Valor da caixa de detalhes e da tabela: `1.234,5 mm`. */
export function formatarValor(valor: ChartValue | undefined, eixo?: ChartAxis): string {
  if (valor === null || valor === undefined || !Number.isFinite(valor)) return getMessages(idioma).grafico.semDado;
  const texto = eixo?.format ? eixo.format(valor) : num(valor);
  return eixo?.unit ? `${texto} ${eixo.unit}` : texto;
}

/** Rótulo do eixo: compacto a partir de 10 mil (`12,4 mil`). */
export function formatarPasso(valor: number, eixo?: ChartAxis): string {
  if (eixo?.format) return eixo.format(valor);
  return formatNumber(valor, { compact: Math.abs(valor) >= 10000, language: idioma });
}

/** Lê o campo como número; texto, `undefined` e `NaN` viram `null` (sem dado). */
export function lerNumero(valor: unknown): ChartValue {
  return typeof valor === 'number' && Number.isFinite(valor) ? valor : null;
}

/** Passo "redondo" de 1, 2 ou 5 × 10ⁿ, o mais próximo acima do passo bruto. */
export function passoRedondo(bruto: number): number {
  if (!(bruto > 0)) return 1;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const f = bruto / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * base;
}

export interface DominioRedondo {
  from: number;
  until: number;
  passos: number[];
}

/** Domínio ampliado até múltiplos do passo, com cerca de `target` divisões. */
export function dominioRedondo(minimo: number, maximo: number, alvo = 5): DominioRedondo {
  let min = minimo;
  let max = maximo;
  if (min === max) {
    const folga = min === 0 ? 1 : Math.abs(min) * 0.1;
    min -= folga;
    max += folga;
  }
  const passo = passoRedondo((max - min) / Math.max(1, alvo));
  const casas = Math.max(0, -Math.floor(Math.log10(passo)));
  const de = Math.floor(min / passo + 1e-9) * passo;
  const ate = Math.ceil(max / passo - 1e-9) * passo;
  const passos: number[] = [];
  for (let v = de; v <= ate + passo / 2; v += passo) passos.push(Number(v.toFixed(casas)));
  return { from: passos[0], until: passos[passos.length - 1], passos };
}

export interface EscalaLinear {
  (valor: number): number;
  from: number;
  until: number;
  passos: number[];
}

/** Escala linear de `[from, until]` para `[p0, p1]` (em px), com os passos redondos do domínio. */
export function escalaLinear(dominio: DominioRedondo, p0: number, p1: number): EscalaLinear {
  const { from: de, until: ate } = dominio;
  const k = ate === de ? 0 : (p1 - p0) / (ate - de);
  const escala = ((v: number) => p0 + (v - de) * k) as EscalaLinear;
  escala.from = de;
  escala.until = ate;
  escala.passos = dominio.passos;
  return escala;
}

/** Domínio de um eixo Y a partir dos valores, respeitando `min`/`max` do eixo. */
export function dominioDoEixo(valores: number[], eixo: ChartAxis | undefined, alvo: number, comZero: boolean): DominioRedondo {
  let min = valores.length ? Math.min(...valores) : 0;
  let max = valores.length ? Math.max(...valores) : 1;
  if (comZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  if (eixo?.min !== undefined) min = eixo.min;
  if (eixo?.max !== undefined) max = eixo.max;
  const d = dominioRedondo(min, max, alvo);
  // limite pedido pelo app é exato, sem arredondar para fora
  if (eixo?.min === undefined && eixo?.max === undefined) return d;
  const de = eixo?.min ?? d.from;
  const ate = eixo?.max ?? d.until;
  return { from: de, until: ate, passos: d.passos.filter((p) => p >= de - 1e-9 && p <= ate + 1e-9) };
}

/* ---------- categorias ---------- */

export interface EscalaBanda {
  /** Início da faixa do item `i` (px). */
  start(i: number): number;
  center(i: number): number;
  /** Largura útil da faixa (sem o espaço entre faixas). */
  width: number;
  /** Largura de uma faixa inteira, com o espaço. */
  step: number;
  /** Item sob a posição em px. */
  index(px: number): number;
}

/** Uma faixa por item, com `spacing` (0 a 1) de folga entre elas. */
export function escalaBanda(n: number, p0: number, p1: number, espaco = 0.2): EscalaBanda {
  const passo = n > 0 ? (p1 - p0) / n : 0;
  const largura = passo * (1 - espaco);
  return {
    start: (i) => p0 + i * passo + (passo - largura) / 2,
    center: (i) => p0 + i * passo + passo / 2,
    width: largura,
    step: passo,
    index: (px) => Math.min(n - 1, Math.max(0, Math.floor((px - p0) / (passo || 1)))),
  };
}

/* ---------- datas ---------- */

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** `Date`, timestamp ou texto (`aaaa-mm-dd`, `aaaa-mm`, ISO). Texto sem hora é lido no fuso local. */
export function lerData(valor: unknown): Date | null {
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
  if (typeof valor === 'number') return Number.isFinite(valor) ? new Date(valor) : null;
  if (typeof valor !== 'string') return null;
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(valor);
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1);
  const t = Date.parse(valor);
  return Number.isNaN(t) ? null : new Date(t);
}

type Granularidade = 'day' | 'month' | 'year';

/** Pela menor distância entre datas seguidas: anual, mensal ou diária. */
function granularidade(datas: Date[]): Granularidade {
  const t = datas.map((d) => d.getTime()).sort((a, b) => a - b);
  let menor = Infinity;
  for (let i = 1; i < t.length; i++) if (t[i] > t[i - 1]) menor = Math.min(menor, t[i] - t[i - 1]);
  const dias = menor / 86_400_000;
  if (!Number.isFinite(dias)) return datas.every((d) => d.getMonth() === 0 && d.getDate() === 1) ? 'year' : 'day';
  return dias >= 360 ? 'year' : dias >= 28 ? 'month' : 'day';
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');

/** Formatadores curto (eixo: `jan/21`) e completo (caixa de detalhes: `jan/2021`) para estas datas. */
export function formatadoresDeData(datas: Date[]): { curto: (d: Date) => string; completo: (d: Date) => string } {
  const g = granularidade(datas);
  if (g === 'year') return { curto: (d) => String(d.getFullYear()), completo: (d) => String(d.getFullYear()) };
  // pt-BR: jan/26 e 13/11 (como sempre foi); outros idiomas: nome curto do mês e a ordem do Intl
  const ptBR = idioma === 'pt-BR';
  const mes = (d: Date) => (ptBR ? MESES[d.getMonth()] : dateFormat(idioma, { month: 'short' }).format(d).replace('.', ''));
  if (g === 'month') {
    return {
      curto: (d) => `${mes(d)}/${String(d.getFullYear()).slice(2)}`,
      completo: (d) => `${mes(d)}/${d.getFullYear()}`,
    };
  }
  if (!ptBR) {
    return {
      curto: (d) => dateFormat(idioma, { day: '2-digit', month: '2-digit' }).format(d),
      completo: (d) => dateFormat(idioma, { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d),
    };
  }
  return { curto: (d) => `${doisDigitos(d.getDate())}/${doisDigitos(d.getMonth() + 1)}`, completo: formatBrDate };
}

/** Rótulos do eixo X (curto) e da caixa de detalhes (completo), um por item. */
export function rotulosDoEixoX(valores: unknown[], eixoX: ChartXAxis): { curtos: string[]; completos: string[] } {
  if (eixoX.format) {
    const f = eixoX.format;
    const r = valores.map((v) => (v === null || v === undefined ? '' : f(v as string | number | Date)));
    return { curtos: r, completos: r };
  }
  if (eixoX.type === 'date') {
    const datas = valores.map(lerData);
    const { curto, completo } = formatadoresDeData(datas.filter((d): d is Date => !!d));
    return { curtos: datas.map((d) => (d ? curto(d) : '')), completos: datas.map((d) => (d ? completo(d) : '')) };
  }
  if (eixoX.type === 'number') {
    const r = valores.map((v) => (typeof v === 'number' ? num(v) : String(v ?? '')));
    return { curtos: r, completos: r };
  }
  const r = valores.map((v) => String(v ?? ''));
  return { curtos: r, completos: r };
}

/** Valor numérico do eixo X (`date` vira timestamp); `null` se não der para ler. */
export function posicaoX(valor: unknown, tipo: ChartXAxis['type']): number | null {
  if (tipo === 'date') return lerData(valor)?.getTime() ?? null;
  return lerNumero(valor);
}

/* ---------- texto ---------- */

/**
 * Largura aproximada do texto em px (Inter a 12px, com folga). Estimativa fixa: o
 * desenho não depende da fonte já ter carregado, e o teste visual sai sempre igual.
 */
export function larguraTexto(texto: string, tamanho = 12): number {
  return texto.length * tamanho * 0.56;
}

/**
 * Índices cujos rótulos cabem sem se sobrepor, andando da esquerda para a direita
 * (o primeiro sempre entra). `posicoes` em px, na ordem dos itens.
 */
export function rotulosQueCabem(posicoes: number[], rotulos: string[], folga = 10): number[] {
  const escolhidos: number[] = [];
  let fim = -Infinity;
  posicoes.forEach((p, i) => {
    const meia = larguraTexto(rotulos[i]) / 2;
    if (!rotulos[i] || p - meia < fim + folga) return;
    escolhidos.push(i);
    fim = p + meia;
  });
  return escolhidos;
}

/**
 * Um rótulo a cada N itens, com N fixo (para faixas de mesmo tamanho): o mesmo
 * espaçamento do começo ao fim do eixo.
 */
export function rotulosACadaN(passo: number, rotulos: string[], folga = 10): number[] {
  const maior = Math.max(0, ...rotulos.map((r) => larguraTexto(r)));
  const n = Math.max(1, Math.ceil((maior + folga) / Math.max(1, passo)));
  return rotulos.map((_, i) => i).filter((i) => i % n === 0);
}

/* ---------- estatística ---------- */

export interface LinearRegression {
  slope: number;
  intercept: number;
  /** Correlação de Pearson. */
  r: number;
  r2: number;
  n: number;
}

/**
 * Reta dos mínimos quadrados (`y = slope × x + intercept`) com `r`, `r²` e `n`.
 * Pontos com `x` ou `y` não numérico ficam de fora. `null` com menos de 3 pontos ou
 * variância zero em `x` ou em `y`.
 */
export function linearRegression(pontos: ReadonlyArray<{ x: number | null; y: number | null }>): LinearRegression | null {
  const validos = pontos.filter(
    (p): p is { x: number; y: number } => typeof p.x === 'number' && typeof p.y === 'number' && Number.isFinite(p.x) && Number.isFinite(p.y),
  );
  const n = validos.length;
  if (n < 3) return null;
  const mx = validos.reduce((s, p) => s + p.x, 0) / n;
  const my = validos.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of validos) {
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
    sxy += (p.x - mx) * (p.y - my);
  }
  if (sxx === 0 || syy === 0) return null;
  const inclinacao = sxy / sxx;
  const r = sxy / Math.sqrt(sxx * syy);
  return { slope: inclinacao, intercept: my - inclinacao * mx, r, r2: r * r, n };
}
