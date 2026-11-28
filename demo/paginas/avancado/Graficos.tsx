import { useMemo, useState } from 'react';
import {
  Button,
  PageHeader,
  BarChart,
  ComboChart,
  ScatterChart,
  LineChart,
  Stat,
  StatGroup,
  Heatmap,
  linearRegression,
  type HeatmapCell,
  type ChartDatum,
} from '../../../src';
import { Bloco } from '../Bloco';
import { PEDIDOS, TABELA_CATEGORIAS, TABELA_PAGAMENTOS } from '../dados';
import { useT } from '../../i18n/useT';
import { rico } from '../../i18n/rico';
import { numeroNoIdioma } from '../../i18n/formatos';

/*
 * Dados FICTÍCIOS e fixos, no mesmo tema das páginas de pedidos e tabelas: um
 * sorteio com semente fixa, para o teste visual dar sempre o mesmo resultado.
 */
function sorteio(semente: number) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const arred = (v: number, casas = 0) => Number(v.toFixed(casas));
const mes = (ano: number, m: number) => `${ano}-${String(m + 1).padStart(2, '0')}`;

const REAL = numeroNoIdioma({ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const CENTAVOS = numeroNoIdioma({ style: 'currency', currency: 'BRL' });
const emReais = (v: number) => REAL.format(v);
const emCentavos = (v: number) => CENTAVOS.format(v);

/** Peso de cada mês nas vendas: novembro e dezembro puxam, fevereiro é fraco. */
const SAZONAL = [0.86, 0.8, 0.95, 0.93, 1.02, 0.97, 0.99, 1.01, 0.96, 1.04, 1.22, 1.38];

// 24 meses, de julho de 2024 a junho de 2026
const MESES_24 = Array.from({ length: 24 }, (_, i) => ({ ano: 2024 + Math.floor((i + 6) / 12), m: (i + 6) % 12, i }));
const s1 = sorteio(11);
const MENSAL = MESES_24.map(({ ano, m, i }) => {
  const pedidos = Math.round((1180 + i * 22) * SAZONAL[m] * (0.93 + s1() * 0.14));
  const ticket = arred(168 + i * 1.6 + (s1() - 0.5) * 18, 2);
  return { mes: mes(ano, m), pedidos, ticket, faturamento: Math.round(pedidos * ticket), meta: Math.round((205000 + i * 4200) * SAZONAL[m]) };
});
const FATURAMENTO: ChartDatum[] = MENSAL.map((d) => ({ mes: d.mes, faturamento: d.mes === '2025-04' ? null : d.faturamento, meta: d.meta }));
const MEDIA_MENSAL = Math.round(MENSAL.reduce((t, d) => t + d.faturamento, 0) / MENSAL.length);
const DESVIO_META: ChartDatum[] = MENSAL.slice(-18).map((d) => ({ mes: d.mes, desvio: Math.round((d.faturamento - d.meta) / 1000) }));
const COMBINADO: ChartDatum[] = MENSAL.slice(-12).map((d) => ({ mes: d.mes, pedidos: d.pedidos, ticket: d.ticket }));

// pedidos por forma de pagamento (nomes da tabela Formas de pagamento), com a tendência do Pix
const nomePagamento = (prefixo: string) => TABELA_PAGAMENTOS.find((p) => p.nome.startsWith(prefixo))?.nome ?? prefixo;
const PIX = nomePagamento('Pix');
const CREDITO = nomePagamento('Cartão de crédito à vista');
const BOLETO = nomePagamento('Boleto bancário');
const s2 = sorteio(3);
const PAGAMENTOS = MENSAL.map((d, i) => ({
  mes: d.mes,
  pix: Math.round(d.pedidos * (0.3 + i * 0.008) * (0.95 + s2() * 0.1)),
  credito: Math.round(d.pedidos * (0.38 - i * 0.002) * (0.95 + s2() * 0.1)),
  boleto: d.mes === '2025-09' ? null : Math.round(d.pedidos * (0.2 - i * 0.004) * (0.9 + s2() * 0.2)),
}));
const retaPix = linearRegression(PAGAMENTOS.map((d, i) => ({ x: i, y: d.pix })))!;
const POR_PAGAMENTO: ChartDatum[] = PAGAMENTOS.map((d, i) => ({ ...d, tendencia: Math.round(retaPix.intercept + retaPix.slope * i) }));

// pedidos por dia: 120 dias, de janeiro a abril de 2026 (domingo vende menos)
const s3 = sorteio(5);
const POR_DIA: ChartDatum[] = Array.from({ length: 120 }, (_, i) => {
  const d = new Date(2026, 0, 1 + i);
  const fator = d.getDay() === 0 ? 0.45 : d.getDay() === 6 ? 0.8 : 1;
  return {
    dia: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    pedidos: Math.round((38 + i * 0.12) * fator * (0.75 + s3() * 0.5)),
  };
});

// vendas por categoria (as seis ativas com mais produtos da tabela Categorias), 1º semestre de 2025 e de 2026
const s4 = sorteio(8);
const POR_CATEGORIA: ChartDatum[] = (TABELA_CATEGORIAS.filter((c) => c.ativa)
  .sort((a, b) => b.produtos - a.produtos)
  .slice(0, 6)
  .map((c, i) => ({
    categoria: c.nome,
    ano2025: c.nome === 'Utilidades' ? null : arred(c.produtos * 0.62 * (0.85 + s4() * 0.3), 1),
    ano2026: arred(c.produtos * 0.62 * (1.02 + s4() * 0.3) + i, 1),
  })));

// clientes que mais compraram: somados dos pedidos da página Pedidos
const totalPorCliente = new Map<string, number>();
for (const p of PEDIDOS) if (p.situacao !== 'Cancelado') totalPorCliente.set(p.cliente, (totalPorCliente.get(p.cliente) ?? 0) + p.total);
const RANKING: ChartDatum[] = [...totalPorCliente]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 7)
  .map(([cliente, total]) => ({ cliente, total: Math.round(total) }));
const MEDIA_RANKING = Math.round(RANKING.reduce((t, d) => t + (d.total as number), 0) / RANKING.length);

// produtos: preço × unidades vendidas no mês (quanto mais caro, menos sai)
const PRODUTOS = [
  ['Arroz tipo 1 — 5 kg', 27.9],
  ['Feijão carioca — 1 kg', 8.49],
  ['Café torrado — 500 g', 18.9],
  ['Detergente neutro — 500 ml', 2.79],
  ['Papel A4 — resma 500 fls', 32.5],
  ['Caneta esferográfica — cx 50', 44],
  ['Açúcar refinado — 1 kg', 4.99],
  ['Óleo de soja — 900 ml', 7.29],
  ['Leite integral — 1 l', 5.49],
  ['Sabão em pó — 1,6 kg', 21.9],
  ['Papel higiênico — 12 rolos', 19.9],
  ['Água mineral — fardo 12', 16.9],
  ['Refrigerante — 2 l', 9.99],
  ['Biscoito recheado — 140 g', 3.49],
  ['Macarrão espaguete — 500 g', 4.79],
  ['Molho de tomate — 340 g', 3.99],
  ['Desinfetante — 2 l', 12.9],
  ['Shampoo — 400 ml', 17.5],
  ['Creme dental — 90 g', 4.29],
  ['Ração para cães — 3 kg', 39.9],
  ['Caderno universitário', 24.9],
  ['Fita adesiva larga', 11.5],
] as const;
const s6 = sorteio(17);
const DISPERSAO: ChartDatum[] = PRODUTOS.map(([produto, preco], i) => {
  const promocao = i % 5 === 2;
  const unidades = Math.round(Math.max(40, (980 - preco * 19) * (0.7 + s6() * 0.6) * (promocao ? 1.35 : 1)));
  return { produto, preco, unidades, promocao };
});
const retaPreco = linearRegression(DISPERSAO.map((d) => ({ x: d.preco as number, y: d.unidades as number })))!;

// pedidos por hora e dia da semana (soma do semestre); o sistema ficou em manutenção num domingo de madrugada
const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const HORAS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}h`);
/** Movimento por hora: quase nada de madrugada, picos no almoço e no fim da tarde. */
const POR_HORA = [2, 1, 1, 1, 1, 3, 8, 18, 34, 46, 52, 60, 66, 58, 50, 52, 58, 64, 70, 62, 44, 30, 16, 7];
const s7 = sorteio(19);
const CALOR: HeatmapCell[] = HORAS.flatMap((hora, h) =>
  DIAS.map((dia, d) => {
    const fimDeSemana = d === 6 ? 0.5 : d === 5 ? 0.8 : 1;
    const value = d === 6 && h >= 3 && h <= 4 ? null : Math.round(POR_HORA[h] * 4 * fimDeSemana * (0.8 + s7() * 0.4));
    return { row: hora, column: dia, value: value };
  }),
);

const ULTIMO = MENSAL[MENSAL.length - 1];
const PENULTIMO = MENSAL[MENSAL.length - 2];
const variacao = (atual: number, anterior: number) => arred(((atual - anterior) / anterior) * 100, 2);

export function PaginaGraficos() {
  const { t, tc } = useT();
  // nomes dos produtos e dias da semana no idioma (os dados ficam em pt-BR)
  const dispersao = useMemo(() => DISPERSAO.map((d) => ({ ...d, produto: tc(d.produto) })), [tc]);
  const calor = useMemo(() => CALOR.map((c) => ({ ...c, column: tc(c.column) })), [tc]);
  // trocar a key monta os gráficos de novo: é assim que a entrada animada se repete
  const [rodada, setRodada] = useState(0);
  return (
    <div className="demo-pilha">
      <PageHeader title={t('paginas.graficos.titulo')} icon="chart-line" breadcrumb>{t('paginas.graficos.textos.linhaBarrasCombinadoDispersao')}</PageHeader>

      <StatGroup>
        <Stat
          label={t('paginas.graficos.textos.faturamentoDeJunho')}
          value={emReais(ULTIMO.faturamento)}
          icon="wallet"
          color="var(--chart-1)"
          change={variacao(ULTIMO.faturamento, PENULTIMO.faturamento)}
          trend={MENSAL.slice(-12).map((d) => d.faturamento)}
          description={t('paginas.graficos.textos.ultimos12Meses')}
        />
        <Stat
          label={t('paginas.graficos.textos.pedidosEmJunho')}
          value={ULTIMO.pedidos}
          icon="shopping-cart"
          color="var(--chart-3)"
          change={variacao(ULTIMO.pedidos, PENULTIMO.pedidos)}
          trend={MENSAL.slice(-12).map((d) => d.pedidos)}
          description={t('paginas.graficos.textos.ultimos12Meses')}
        />
        <Stat label={t('paginas.graficos.textos.ticketMedio')} value={emCentavos(ULTIMO.ticket)} icon="credit-card" color="var(--chart-4)" trend={MENSAL.slice(-12).map((d) => d.ticket)} description={t('paginas.graficos.textos.porPedido')} />
        <Stat label={t('paginas.graficos.textos.semMinigrafico')} value={TABELA_CATEGORIAS.length} icon="tags" description={t('paginas.graficos.textos.categoriasCadastradas')} />
      </StatGroup>

      <Bloco titulo={t('paginas.graficos.secoes.linha')} descricao={t('paginas.graficos.textos.faixasSombreadasFimDe')}>
        <LineChart
          title={t('paginas.graficos.textos.faturamentoMensal')}
          description={t('paginas.graficos.textos.faturamentoDeJulhoDe')}
          data={FATURAMENTO}
          xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
          yAxis={{ label: t('paginas.graficos.textos.faturamento'), format: emReais }}
          series={[
            { key: 'faturamento', label: t('paginas.graficos.textos.faturamento') },
            { key: 'meta', label: t('paginas.graficos.textos.meta'), dashed: true },
          ]}
          area
          bands={[
            { from: '2024-11', until: '2024-12', label: t('paginas.graficos.textos.fimDeAno') },
            { from: '2025-11', until: '2025-12', label: t('paginas.graficos.textos.fimDeAno') },
          ]}
          references={[{ value: MEDIA_MENSAL, label: t('paginas.graficos.textos.mediaMensalValor', { valor: emReais(MEDIA_MENSAL) }) }]}
        />
      </Bloco>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.graficos.secoes.variasSeriesETendencia')}>
          <LineChart
            title={t('paginas.graficos.textos.pedidosPorFormaDe')}
            description={t('paginas.graficos.textos.pedidosPorMesPagos', { PIX: tc(PIX), CREDITO: tc(CREDITO), BOLETO: tc(BOLETO), PIX2: tc(PIX) })}
            data={POR_PAGAMENTO}
            xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
            yAxis={{ label: t('paginas.graficos.textos.pedidos') }}
            series={[
              { key: 'pix', label: tc(PIX) },
              { key: 'credito', label: tc(CREDITO) },
              { key: 'boleto', label: tc(BOLETO) },
              { key: 'tendencia', label: t('paginas.graficos.textos.tendenciaDoPix', { PIX: tc(PIX) }), dashed: true, color: 'var(--chart-text)' },
            ]}
          />
        </Bloco>
        <Bloco titulo={t('paginas.graficos.secoes.muitosPontos')}>
          <LineChart
            title={t('paginas.graficos.textos.pedidosPorDiaJaneiro')}
            description={t('paginas.graficos.textos.t120DiasDePedidos')}
            data={POR_DIA}
            xAxis={{ key: 'dia', type: 'date', label: t('paginas.graficos.textos.dia') }}
            yAxis={{ label: t('paginas.graficos.textos.pedidos') }}
            series={[{ key: 'pedidos', label: t('paginas.graficos.textos.pedidosDoDia') }]}
            area
          />
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.graficos.secoes.barrasAgrupadas')}>
          <BarChart
            title={t('paginas.graficos.textos.vendasPorCategoriaNo')}
            description={t('paginas.graficos.textos.vendasDasSeisCategorias')}
            data={POR_CATEGORIA}
            xAxis={{ key: 'categoria', type: 'category', label: t('paginas.graficos.textos.categoria') }}
            yAxis={{ label: t('paginas.graficos.textos.vendas'), unit: tc('mil R$') }}
            series={[
              { key: 'ano2025', label: '2025' },
              { key: 'ano2026', label: '2026' },
            ]}
            labelsOnBars
          />
        </Bloco>
        <Bloco titulo={t('paginas.graficos.secoes.barrasDivergentes')}>
          <BarChart
            title={t('paginas.graficos.textos.faturamentoAcimaOuAbaixo')}
            description={t('paginas.graficos.textos.diferencaEntreOFaturamento')}
            data={DESVIO_META}
            xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
            yAxis={{ label: t('paginas.graficos.textos.diferenca'), unit: tc('mil R$') }}
            series={[{ key: 'desvio', label: t('paginas.graficos.textos.diferencaParaAMeta') }]}
            diverging
          />
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.graficos.secoes.barrasHorizontaisRanking')}>
          <BarChart
            title={t('paginas.graficos.textos.clientesQueMaisCompraram')}
            description={t('paginas.graficos.textos.osSeteClientesCom')}
            data={RANKING}
            xAxis={{ key: 'cliente', type: 'category', label: t('paginas.graficos.textos.cliente') }}
            yAxis={{ label: t('paginas.graficos.textos.totalEmPedidos'), format: emReais }}
            series={[{ key: 'total', label: t('paginas.graficos.textos.totalEmPedidos') }]}
            orientation="horizontal"
            labelsOnBars
            references={[{ value: MEDIA_RANKING, label: t('paginas.graficos.textos.media') }]}
          />
        </Bloco>
        <Bloco titulo={t('paginas.graficos.secoes.combinadoDoisEixos')}>
          <ComboChart
            title={t('paginas.graficos.textos.pedidosETicketMedio')}
            description={t('paginas.graficos.textos.quantidadeDePedidosEm')}
            data={COMBINADO}
            xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
            yAxis={{ label: t('paginas.graficos.textos.pedidos') }}
            rightYAxis={{ label: t('paginas.graficos.textos.ticketMedio'), format: emCentavos }}
            bars={[{ key: 'pedidos', label: t('paginas.graficos.textos.pedidos') }]}
            rows={[{ key: 'ticket', label: t('paginas.graficos.textos.ticketMedio'), color: 'var(--chart-2)' }]}
          />
        </Bloco>
      </div>

      <div className="demo-colunas">
        <Bloco titulo={t('paginas.graficos.secoes.dispersaoComRegressao')}>
          <ScatterChart
            title={t('paginas.graficos.textos.precoUnidadesVendidas')}
            description={t('paginas.graficos.textos.umPontoPorProduto')}
            data={dispersao}
            xAxis={{ label: t('paginas.graficos.textos.preco'), format: emCentavos }}
            yAxis={{ label: t('paginas.graficos.textos.unidadesVendidas') }}
            xKey="preco"
            yKey="unidades"
            labelKey="produto"
            accentKey="promocao"
            pointsLabel={tc("Produtos")}
            accentLabel={t('paginas.graficos.textos.emPromocao')}
            regression
            rating={t('paginas.graficos.textos.aCadaR100', { n: Math.abs(Math.round(retaPreco.slope)) })}
          />
        </Bloco>
        <Bloco titulo={t('paginas.graficos.secoes.estados')}>
          <div className="demo-pilha">
            <LineChart title={t('paginas.graficos.textos.carregando')} data={[]} xAxis={{ key: 'x', type: 'category' }} series={[{ key: 'y', label: 'Y' }]} loading height={120} />
            <BarChart
              title={t('paginas.graficos.textos.pedidosCanceladosNoPeriodo')}
              data={[]}
              xAxis={{ key: 'x', type: 'category' }}
              series={[{ key: 'y', label: 'Y' }]}
              emptyText={t('paginas.graficos.textos.nenhumPedidoCanceladoNo')}
            />
          </div>
        </Bloco>
      </div>

      <Bloco
        titulo={t('paginas.graficos.secoes.animacao')}
        descricao={
          rico(t('paginas.graficos.textos.comAnimacaoAsLinhas'))
        }
      >
        <div className="demo-linha">
          <Button label={t('paginas.graficos.textos.repetirAAnimacao')} icon="rotate-cw" severity="secondary" size="small" onClick={() => setRodada((r) => r + 1)} />
        </div>
        <div key={rodada} className="demo-pilha">
          <StatGroup>
            <Stat
              label={t('paginas.graficos.textos.faturamentoDeJunho')}
              value={emReais(ULTIMO.faturamento)}
              icon="wallet"
              color="var(--chart-1)"
              trend={MENSAL.slice(-12).map((d) => d.faturamento)}
              animation
              description={t('paginas.graficos.textos.ultimos12Meses')}
            />
            <Stat
              label={t('paginas.graficos.textos.pedidosEmJunho')}
              value={ULTIMO.pedidos}
              icon="shopping-cart"
              color="var(--chart-3)"
              trend={MENSAL.slice(-12).map((d) => d.pedidos)}
              animation
              description={t('paginas.graficos.textos.ultimos12Meses')}
            />
          </StatGroup>
          <div className="demo-colunas">
            <ComboChart
              title={t('paginas.graficos.textos.pedidosETicketMedio')}
              data={COMBINADO}
              xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
              yAxis={{ label: t('paginas.graficos.textos.pedidos') }}
              rightYAxis={{ label: t('paginas.graficos.textos.ticketMedio'), format: emCentavos }}
              bars={[{ key: 'pedidos', label: t('paginas.graficos.textos.pedidos') }]}
              rows={[{ key: 'ticket', label: t('paginas.graficos.textos.ticketMedio'), color: 'var(--chart-2)' }]}
              animation
            />
            <BarChart
              title={t('paginas.graficos.textos.faturamentoAcimaOuAbaixo')}
              data={DESVIO_META}
              xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
              yAxis={{ label: t('paginas.graficos.textos.diferenca'), unit: tc('mil R$') }}
              series={[{ key: 'desvio', label: t('paginas.graficos.textos.diferencaParaAMeta') }]}
              diverging
              animation
            />
            <BarChart
              title={t('paginas.graficos.textos.clientesQueMaisCompraram')}
              data={RANKING}
              xAxis={{ key: 'cliente', type: 'category', label: t('paginas.graficos.textos.cliente') }}
              yAxis={{ label: t('paginas.graficos.textos.totalEmPedidos'), format: emReais }}
              series={[{ key: 'total', label: t('paginas.graficos.textos.totalEmPedidos') }]}
              orientation="horizontal"
              labelsOnBars
              references={[{ value: MEDIA_RANKING, label: t('paginas.graficos.textos.media') }]}
              animation
            />
            <ScatterChart
              title={t('paginas.graficos.textos.precoUnidadesVendidas')}
              data={dispersao}
              xAxis={{ label: t('paginas.graficos.textos.preco'), format: emCentavos }}
              yAxis={{ label: t('paginas.graficos.textos.unidadesVendidas') }}
              xKey="preco"
              yKey="unidades"
              labelKey="produto"
              accentKey="promocao"
              pointsLabel={tc("Produtos")}
              accentLabel={t('paginas.graficos.textos.emPromocao')}
              regression
              animation
            />
          </div>
          <LineChart
            title={t('paginas.graficos.textos.faturamentoMensal')}
            data={FATURAMENTO}
            xAxis={{ key: 'mes', type: 'date', label: t('paginas.graficos.textos.mes') }}
            yAxis={{ label: t('paginas.graficos.textos.faturamento'), format: emReais }}
            series={[
              { key: 'faturamento', label: t('paginas.graficos.textos.faturamento') },
              { key: 'meta', label: t('paginas.graficos.textos.meta'), dashed: true },
            ]}
            area
            references={[{ value: MEDIA_MENSAL, label: t('paginas.graficos.textos.mediaMensalValor', { valor: emReais(MEDIA_MENSAL) }) }]}
            animation
          />
        </div>
      </Bloco>

      <Bloco
        titulo={t('paginas.graficos.secoes.mapaDeCalor')}
        descricao={t('paginas.graficos.textos.pedidosPorHoraE')}
      >
        <Heatmap
          title={t('paginas.graficos.textos.pedidosPorHoraE2')}
          description={t('paginas.graficos.textos.gradeDeHorasPor')}
          rows={HORAS}
          columns={DIAS.map(tc)}
          values={calor}
          unit={tc('pedidos')}
          rowsLabel={tc("Hora")}
          height={360}
          animation
        />
      </Bloco>
    </div>
  );
}
