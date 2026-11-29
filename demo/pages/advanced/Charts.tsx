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
import { Block } from '../Block';
import { ORDERS, CATEGORIES_TABLE, PAYMENTS_TABLE } from '../data';
import { useT } from '../../i18n/useT';
import { rich } from '../../i18n/rich';
import { numberInLanguage } from '../../i18n/formats';

/*
 * FICTITIOUS, fixed data, in the same theme as the orders and tables pages: a
 * draw with a fixed seed, so the visual test always gives the same result.
 */
function draw(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rounded = (v: number, decimals = 0) => Number(v.toFixed(decimals));
const month = (year: number, m: number) => `${year}-${String(m + 1).padStart(2, '0')}`;

const REAL = numberInLanguage({ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const CENTS = numberInLanguage({ style: 'currency', currency: 'BRL' });
const inReais = (v: number) => REAL.format(v);
const inCents = (v: number) => CENTS.format(v);

/** Weight of each month in sales: November and December pull, February is weak. */
const SEASONAL = [0.86, 0.8, 0.95, 0.93, 1.02, 0.97, 0.99, 1.01, 0.96, 1.04, 1.22, 1.38];

// 24 months, from July 2024 to June 2026
const MONTHS_24 = Array.from({ length: 24 }, (_, i) => ({ year: 2024 + Math.floor((i + 6) / 12), m: (i + 6) % 12, i }));
const s1 = draw(11);
const MONTHLY = MONTHS_24.map(({ year, m, i }) => {
  const orders = Math.round((1180 + i * 22) * SEASONAL[m] * (0.93 + s1() * 0.14));
  const ticket = rounded(168 + i * 1.6 + (s1() - 0.5) * 18, 2);
  return { month: month(year, m), orders, ticket, revenue: Math.round(orders * ticket), goal: Math.round((205000 + i * 4200) * SEASONAL[m]) };
});
const REVENUE: ChartDatum[] = MONTHLY.map((d) => ({ month: d.month, revenue: d.month === '2025-04' ? null : d.revenue, goal: d.goal }));
const MONTHLY_AVERAGE = Math.round(MONTHLY.reduce((t, d) => t + d.revenue, 0) / MONTHLY.length);
const GOAL_DEVIATION: ChartDatum[] = MONTHLY.slice(-18).map((d) => ({ month: d.month, deviation: Math.round((d.revenue - d.goal) / 1000) }));
const COMBO: ChartDatum[] = MONTHLY.slice(-12).map((d) => ({ month: d.month, orders: d.orders, ticket: d.ticket }));

// orders by payment method (names from the Payment methods table), with the Pix trend
const paymentName = (prefix: string) => PAYMENTS_TABLE.find((p) => p.name.startsWith(prefix))?.name ?? prefix;
const PIX = paymentName('Pix');
const CREDIT = paymentName('Cartão de crédito à vista');
const BOLETO = paymentName('Boleto bancário');
const s2 = draw(3);
const PAYMENTS = MONTHLY.map((d, i) => ({
  month: d.month,
  pix: Math.round(d.orders * (0.3 + i * 0.008) * (0.95 + s2() * 0.1)),
  credit: Math.round(d.orders * (0.38 - i * 0.002) * (0.95 + s2() * 0.1)),
  boleto: d.month === '2025-09' ? null : Math.round(d.orders * (0.2 - i * 0.004) * (0.9 + s2() * 0.2)),
}));
const pixTrend = linearRegression(PAYMENTS.map((d, i) => ({ x: i, y: d.pix })))!;
const PER_PAYMENT: ChartDatum[] = PAYMENTS.map((d, i) => ({ ...d, trend: Math.round(pixTrend.intercept + pixTrend.slope * i) }));

// orders per day: 120 days, from January to April 2026 (Sunday sells less)
const s3 = draw(5);
const PER_DAY: ChartDatum[] = Array.from({ length: 120 }, (_, i) => {
  const d = new Date(2026, 0, 1 + i);
  const factor = d.getDay() === 0 ? 0.45 : d.getDay() === 6 ? 0.8 : 1;
  return {
    day: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    orders: Math.round((38 + i * 0.12) * factor * (0.75 + s3() * 0.5)),
  };
});

// sales by category (the six active ones with the most products in the Categories table), 1st half of 2025 and 2026
const s4 = draw(8);
const PER_CATEGORY: ChartDatum[] = (CATEGORIES_TABLE.filter((c) => c.active)
  .sort((a, b) => b.products - a.products)
  .slice(0, 6)
  .map((c, i) => ({
    category: c.name,
    year2025: c.name === 'Utilidades' ? null : rounded(c.products * 0.62 * (0.85 + s4() * 0.3), 1),
    year2026: rounded(c.products * 0.62 * (1.02 + s4() * 0.3) + i, 1),
  })));

// top customers: summed from the orders on the Orders page
const totalByCustomer = new Map<string, number>();
for (const p of ORDERS) if (p.status !== 'Cancelado') totalByCustomer.set(p.customer, (totalByCustomer.get(p.customer) ?? 0) + p.total);
const RANKING: ChartDatum[] = [...totalByCustomer]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 7)
  .map(([customer, total]) => ({ customer, total: Math.round(total) }));
const RANKING_AVERAGE = Math.round(RANKING.reduce((t, d) => t + (d.total as number), 0) / RANKING.length);

// products: price × units sold in the month (the pricier, the fewer sold)
const PRODUCTS = [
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
const s6 = draw(17);
const SCATTER: ChartDatum[] = PRODUCTS.map(([product, price], i) => {
  const promo = i % 5 === 2;
  const units = Math.round(Math.max(40, (980 - price * 19) * (0.7 + s6() * 0.6) * (promo ? 1.35 : 1)));
  return { product, price, units, promo };
});
const priceTrend = linearRegression(SCATTER.map((d) => ({ x: d.price as number, y: d.units as number })))!;

// orders by hour and weekday (semester total); the system was under maintenance one Sunday before dawn
const DAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}h`);
/** Traffic by hour: almost nothing before dawn, peaks at lunch and late afternoon. */
const PER_HOUR = [2, 1, 1, 1, 1, 3, 8, 18, 34, 46, 52, 60, 66, 58, 50, 52, 58, 64, 70, 62, 44, 30, 16, 7];
const s7 = draw(19);
const HEAT: HeatmapCell[] = HOURS.flatMap((time, h) =>
  DAYS.map((day, d) => {
    const weekend = d === 6 ? 0.5 : d === 5 ? 0.8 : 1;
    const value = d === 6 && h >= 3 && h <= 4 ? null : Math.round(PER_HOUR[h] * 4 * weekend * (0.8 + s7() * 0.4));
    return { row: time, column: day, value };
  }),
);

const LAST = MONTHLY[MONTHLY.length - 1];
const PENULTIMATE = MONTHLY[MONTHLY.length - 2];
const change = (current: number, previous: number) => rounded(((current - previous) / previous) * 100, 2);

export function ChartsPage() {
  const { t, tc } = useT();
  // product names and weekdays in the language (the data stays in pt-BR)
  const scatter = useMemo(() => SCATTER.map((d) => ({ ...d, product: tc(d.product) })), [tc]);
  const heat = useMemo(() => HEAT.map((c) => ({ ...c, column: tc(c.column) })), [tc]);
  // changing the key remounts the charts: that's how the animated entrance repeats
  const [round, setRound] = useState(0);
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.charts.title')} icon="chart-line" breadcrumb>{t('pages.charts.texts.lineBarsCombinedScatter')}</PageHeader>

      <StatGroup>
        <Stat
          label={t('pages.charts.texts.juneRevenue')}
          value={inReais(LAST.revenue)}
          icon="wallet"
          color="var(--chart-1)"
          change={change(LAST.revenue, PENULTIMATE.revenue)}
          trend={MONTHLY.slice(-12).map((d) => d.revenue)}
          description={t('pages.charts.texts.last12Months')}
        />
        <Stat
          label={t('pages.charts.texts.ordersJune')}
          value={LAST.orders}
          icon="shopping-cart"
          color="var(--chart-3)"
          change={change(LAST.orders, PENULTIMATE.orders)}
          trend={MONTHLY.slice(-12).map((d) => d.orders)}
          description={t('pages.charts.texts.last12Months')}
        />
        <Stat label={t('pages.charts.texts.averageTicket')} value={inCents(LAST.ticket)} icon="credit-card" color="var(--chart-4)" trend={MONTHLY.slice(-12).map((d) => d.ticket)} description={t('pages.charts.texts.perOrder')} />
        <Stat label={t('pages.charts.texts.noSparkline')} value={CATEGORIES_TABLE.length} icon="tags" description={t('pages.charts.texts.categoriesRegistered')} />
      </StatGroup>

      <Block title={t('pages.charts.sections.line')} description={t('pages.charts.texts.shadedBandsYearEnd')}>
        <LineChart
          title={t('pages.charts.texts.monthlyRevenue')}
          description={t('pages.charts.texts.revenueJuly2024June')}
          data={REVENUE}
          xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
          yAxis={{ label: t('pages.charts.texts.revenue'), format: inReais }}
          series={[
            { key: 'revenue', label: t('pages.charts.texts.revenue') },
            { key: 'goal', label: t('pages.charts.texts.target'), dashed: true },
          ]}
          area
          bands={[
            { from: '2024-11', until: '2024-12', label: t('pages.charts.texts.yearEnd') },
            { from: '2025-11', until: '2025-12', label: t('pages.charts.texts.yearEnd') },
          ]}
          references={[{ value: MONTHLY_AVERAGE, label: t('pages.charts.texts.monthlyAverage', { value: inReais(MONTHLY_AVERAGE) }) }]}
        />
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.charts.sections.severalSeriesTrend')}>
          <LineChart
            title={t('pages.charts.texts.ordersPaymentMethod')}
            description={t('pages.charts.texts.ordersPerMonthPaid', { PIX: tc(PIX), CREDIT: tc(CREDIT), BOLETO: tc(BOLETO), PIX2: tc(PIX) })}
            data={PER_PAYMENT}
            xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
            yAxis={{ label: t('pages.charts.texts.orders') }}
            series={[
              { key: 'pix', label: tc(PIX) },
              { key: 'credit', label: tc(CREDIT) },
              { key: 'boleto', label: tc(BOLETO) },
              { key: 'trend', label: t('pages.charts.texts.trend', { PIX: tc(PIX) }), dashed: true, color: 'var(--chart-text)' },
            ]}
          />
        </Block>
        <Block title={t('pages.charts.sections.manyPoints')}>
          <LineChart
            title={t('pages.charts.texts.ordersPerDayJanuary')}
            description={t('pages.charts.texts.n120DaysOrdersDips')}
            data={PER_DAY}
            xAxis={{ key: 'day', type: 'date', label: t('pages.charts.texts.day') }}
            yAxis={{ label: t('pages.charts.texts.orders') }}
            series={[{ key: 'orders', label: t('pages.charts.texts.ordersDay') }]}
            area
          />
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.charts.sections.groupedBars')}>
          <BarChart
            title={t('pages.charts.texts.salesCategoryFirstHalf')}
            description={t('pages.charts.texts.salesSixActiveCategories')}
            data={PER_CATEGORY}
            xAxis={{ key: 'category', type: 'category', label: t('pages.charts.texts.category') }}
            yAxis={{ label: t('pages.charts.texts.sales'), unit: tc('mil R$') }}
            series={[
              { key: 'year2025', label: '2025' },
              { key: 'year2026', label: '2026' },
            ]}
            labelsOnBars
          />
        </Block>
        <Block title={t('pages.charts.sections.divergingBars')}>
          <BarChart
            title={t('pages.charts.texts.revenueAboveBelowTarget')}
            description={t('pages.charts.texts.differenceBetweenRevenueTarget')}
            data={GOAL_DEVIATION}
            xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
            yAxis={{ label: t('pages.charts.texts.difference'), unit: tc('mil R$') }}
            series={[{ key: 'deviation', label: t('pages.charts.texts.differenceTarget') }]}
            diverging
          />
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.charts.sections.horizontalBarsRanking')}>
          <BarChart
            title={t('pages.charts.texts.topCustomers')}
            description={t('pages.charts.texts.sevenCustomersHighestValue')}
            data={RANKING}
            xAxis={{ key: 'customer', type: 'category', label: t('pages.charts.texts.customer') }}
            yAxis={{ label: t('pages.charts.texts.totalOrders'), format: inReais }}
            series={[{ key: 'total', label: t('pages.charts.texts.totalOrders') }]}
            orientation="horizontal"
            labelsOnBars
            references={[{ value: RANKING_AVERAGE, label: t('pages.charts.texts.average') }]}
          />
        </Block>
        <Block title={t('pages.charts.sections.combinedTwoAxes')}>
          <ComboChart
            title={t('pages.charts.texts.ordersAverageTicket')}
            description={t('pages.charts.texts.numberOrdersBarsLeft')}
            data={COMBO}
            xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
            yAxis={{ label: t('pages.charts.texts.orders') }}
            rightYAxis={{ label: t('pages.charts.texts.averageTicket'), format: inCents }}
            bars={[{ key: 'orders', label: t('pages.charts.texts.orders') }]}
            rows={[{ key: 'ticket', label: t('pages.charts.texts.averageTicket'), color: 'var(--chart-2)' }]}
          />
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.charts.sections.scatterRegression')}>
          <ScatterChart
            title={t('pages.charts.texts.priceUnitsSold')}
            description={t('pages.charts.texts.onePointPerProduct')}
            data={scatter}
            xAxis={{ label: t('pages.charts.texts.price'), format: inCents }}
            yAxis={{ label: t('pages.charts.texts.unitsSold') }}
            xKey="price"
            yKey="units"
            labelKey="product"
            accentKey="promo"
            pointsLabel={tc("Produtos")}
            accentLabel={t('pages.charts.texts.sale')}
            regression
            rating={t('pages.charts.texts.everyR100', { n: Math.abs(Math.round(priceTrend.slope)) })}
          />
        </Block>
        <Block title={t('pages.charts.sections.states')}>
          <div className="demo-stack">
            <LineChart title={t('pages.charts.texts.loading')} data={[]} xAxis={{ key: 'x', type: 'category' }} series={[{ key: 'y', label: 'Y' }]} loading height={120} />
            <BarChart
              title={t('pages.charts.texts.ordersCancelledPeriod')}
              data={[]}
              xAxis={{ key: 'x', type: 'category' }}
              series={[{ key: 'y', label: 'Y' }]}
              emptyText={t('pages.charts.texts.noOrdersCancelledChosen')}
            />
          </div>
        </Block>
      </div>

      <Block
        title={t('pages.charts.sections.animation')}
        description={
          rich(t('pages.charts.texts.animationLinesDrawThemselves'))
        }
      >
        <div className="demo-line">
          <Button label={t('pages.charts.texts.replayAnimation')} icon="rotate-cw" severity="secondary" size="small" onClick={() => setRound((r) => r + 1)} />
        </div>
        <div key={round} className="demo-stack">
          <StatGroup>
            <Stat
              label={t('pages.charts.texts.juneRevenue')}
              value={inReais(LAST.revenue)}
              icon="wallet"
              color="var(--chart-1)"
              trend={MONTHLY.slice(-12).map((d) => d.revenue)}
              animation
              description={t('pages.charts.texts.last12Months')}
            />
            <Stat
              label={t('pages.charts.texts.ordersJune')}
              value={LAST.orders}
              icon="shopping-cart"
              color="var(--chart-3)"
              trend={MONTHLY.slice(-12).map((d) => d.orders)}
              animation
              description={t('pages.charts.texts.last12Months')}
            />
          </StatGroup>
          <div className="demo-columns">
            <ComboChart
              title={t('pages.charts.texts.ordersAverageTicket')}
              data={COMBO}
              xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
              yAxis={{ label: t('pages.charts.texts.orders') }}
              rightYAxis={{ label: t('pages.charts.texts.averageTicket'), format: inCents }}
              bars={[{ key: 'orders', label: t('pages.charts.texts.orders') }]}
              rows={[{ key: 'ticket', label: t('pages.charts.texts.averageTicket'), color: 'var(--chart-2)' }]}
              animation
            />
            <BarChart
              title={t('pages.charts.texts.revenueAboveBelowTarget')}
              data={GOAL_DEVIATION}
              xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
              yAxis={{ label: t('pages.charts.texts.difference'), unit: tc('mil R$') }}
              series={[{ key: 'deviation', label: t('pages.charts.texts.differenceTarget') }]}
              diverging
              animation
            />
            <BarChart
              title={t('pages.charts.texts.topCustomers')}
              data={RANKING}
              xAxis={{ key: 'customer', type: 'category', label: t('pages.charts.texts.customer') }}
              yAxis={{ label: t('pages.charts.texts.totalOrders'), format: inReais }}
              series={[{ key: 'total', label: t('pages.charts.texts.totalOrders') }]}
              orientation="horizontal"
              labelsOnBars
              references={[{ value: RANKING_AVERAGE, label: t('pages.charts.texts.average') }]}
              animation
            />
            <ScatterChart
              title={t('pages.charts.texts.priceUnitsSold')}
              data={scatter}
              xAxis={{ label: t('pages.charts.texts.price'), format: inCents }}
              yAxis={{ label: t('pages.charts.texts.unitsSold') }}
              xKey="price"
              yKey="units"
              labelKey="product"
              accentKey="promo"
              pointsLabel={tc("Produtos")}
              accentLabel={t('pages.charts.texts.sale')}
              regression
              animation
            />
          </div>
          <LineChart
            title={t('pages.charts.texts.monthlyRevenue')}
            data={REVENUE}
            xAxis={{ key: 'month', type: 'date', label: t('pages.charts.texts.month') }}
            yAxis={{ label: t('pages.charts.texts.revenue'), format: inReais }}
            series={[
              { key: 'revenue', label: t('pages.charts.texts.revenue') },
              { key: 'goal', label: t('pages.charts.texts.target'), dashed: true },
            ]}
            area
            references={[{ value: MONTHLY_AVERAGE, label: t('pages.charts.texts.monthlyAverage', { value: inReais(MONTHLY_AVERAGE) }) }]}
            animation
          />
        </div>
      </Block>

      <Block
        title={t('pages.charts.sections.heatMap')}
        description={t('pages.charts.texts.ordersHourDayWeek')}
      >
        <Heatmap
          title={t('pages.charts.texts.ordersHourDayWeek2')}
          description={t('pages.charts.texts.gridHoursDayWeek')}
          rows={HOURS}
          columns={DAYS.map(tc)}
          values={heat}
          unit={tc('pedidos')}
          rowsLabel={tc("Hora")}
          height={360}
          animation
        />
      </Block>
    </div>
  );
}
