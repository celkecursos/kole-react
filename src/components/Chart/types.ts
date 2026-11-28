/** `null` = sem dado: a linha fica com uma falha, a barra some, a célula fica sem cor. Nunca vira zero. */
export type ChartValue = number | null;

export interface ChartSeries {
  /** Campo de cada item de `data`. */
  key: string;
  /** Legenda e caixa de detalhes. */
  label: string;
  /** Padrão: `--chart-1`, `--chart-2`… na ordem das séries. */
  color?: string;
  /** Ex.: linha de tendência. */
  dashed?: boolean;
  /** Só no `ComboChart`. Padrão: barras no esquerdo, linhas no direito. */
  axis?: 'left' | 'right';
}

export interface ChartAxis {
  /** Ex.: "Vendas". */
  label?: string;
  /** Ex.: "mil R$"; aparece no eixo e na caixa de detalhes. */
  unit?: string;
  format?: (valor: number) => string;
  min?: number;
  max?: number;
}

export interface ChartXAxis {
  key: string;
  /** `date` aceita `Date`, timestamp ou texto `aaaa-mm-dd` / `aaaa-mm`. */
  type: 'category' | 'date' | 'number';
  /** Cabeçalho da coluna na tabela do "Ver dados" (padrão: Categoria, Data ou Valor). */
  label?: string;
  format?: (valor: string | number | Date) => string;
}

/** Linha horizontal de referência (ex.: média mensal). */
export interface ChartReference {
  value: number;
  label: string;
  axis?: 'left' | 'right';
}

/** Intervalo sombreado no eixo X (ex.: novembro e dezembro). `from` e `until` são valores do eixo X. */
export interface ChartBand {
  from: string | number;
  until: string | number;
  label?: string;
}

/** Item de `data`: um objeto por ponto do eixo X. */
export type ChartDatum = Record<string, unknown>;

/** Props comuns a todos os gráficos. */
export interface ChartBaseProps {
  /** Nome acessível do gráfico (aparece acima dele). */
  title: string;
  /** Resumo em texto para leitor de tela (ex.: "Faturamento mensal de 2025, máximo em dezembro"). */
  description?: string;
  /** Altura da área do gráfico em px. Padrão `280`; a largura acompanha o container. */
  height?: number;
  /** Padrão `true`. Clicar num item esconde ou mostra a série. */
  legend?: boolean;
  loading?: boolean;
  /** Sem dados, mostra o `EmptyState` com este texto. */
  emptyText?: string;
  /**
   * Anima a entrada do gráfico (linhas se desenham, barras crescem a partir do zero).
   * Só na primeira vez que aparece, não a cada atualização dos dados, e nunca com
   * "reduzir movimento" ligado no sistema. Padrão `false`.
   */
  animation?: boolean;
  /** Padrão `true`. Botão que alterna entre o gráfico e uma `Table` com os mesmos valores. */
  viewData?: boolean;
  className?: string;
}
