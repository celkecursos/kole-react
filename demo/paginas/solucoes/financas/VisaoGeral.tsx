import {
  RowAction,
  Button,
  Card,
  ComboChart,
  DonutChart,
  Stat,
  StatGroup,
  Progress,
  DueBadge,
  Money,
  EmptyState,
  isoDate,
  formatCurrency,
  formatPercent,
  monthsInPeriod,
  toDate,
  sumCurrency,
  useToast,
  percentChange,
} from '../../../../src';
import { dia, hoje, type Lancamento } from './dados';
import { CabecalhoFinancas, IconeCategoria, IconeConta, TIPO_CONTA, dataBr, useEditorLancamento, useMoeda } from './comum';
import {
  acoes,
  categoria,
  categoriasDo,
  contasDo,
  doEspaco,
  intervaloDeslocado,
  noIntervalo,
  orcamentoDe,
  porCategoria,
  saldoConta,
  totais,
  useFinancas,
  vencePorSi,
} from './estado';
import { ROTAS } from './rotas';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';
import { dataNoIdioma } from '../../../i18n/formatos';

const MES_CURTO = dataNoIdioma({ month: 'short' });

/** End of each of the `n` months up to `ate`'s month (the current month stops at today). */
function fimDosMeses(ate: string, n: number): string[] {
  const d = toDate(ate);
  const hojeIso = dia(0);
  return Array.from({ length: n }, (_, i) => {
    const fim = isoDate(new Date(d.getFullYear(), d.getMonth() - (n - 1 - i) + 1, 0));
    return fim > hojeIso ? hojeIso : fim;
  });
}

export function VisaoGeral({ navegar }: { navegar: (r: string) => void }) {
  const { t, idioma, tc } = useT();
  const { espaco, periodo, lancamentos, orcamentos } = useFinancas();
  const moeda = useMoeda();
  const toast = useToast();
  const abrir = useEditorLancamento();
  const empresa = espaco === 'empresa';

  const todos = doEspaco(lancamentos, espaco);
  const doPeriodo = noIntervalo(todos, periodo);
  const meses = monthsInPeriod(periodo).length;
  const soma = totais(doPeriodo);
  const ta = totais(noIntervalo(todos, intervaloDeslocado(periodo, -meses)));

  const contas = contasDo(espaco);
  const bancarias = contas.filter((c) => c.tipo !== 'card');
  const saldoEm = (ate: string) => sumCurrency(bancarias.map((c) => saldoConta(c, todos, ate)));
  const saldoTotal = saldoEm(dia(0));
  const fins = fimDosMeses(dia(0), 6);

  // the 6 months ending at the end of the period
  const ultimos = Array.from({ length: 6 }, (_, i) => {
    const fim = toDate(periodo.until);
    const ini = new Date(fim.getFullYear(), fim.getMonth() - 5 + i, 1);
    return { from: isoDate(ini), until: isoDate(new Date(ini.getFullYear(), ini.getMonth() + 1, 0)) };
  });
  const serie = ultimos.map((m) => {
    const x = totais(noIntervalo(todos, m));
    return { mes: m.from.slice(0, 7), receitas: x.receitas, despesas: x.despesas, resultado: x.saldo };
  });

  const despesasCat = porCategoria(doPeriodo, 'expense');
  const pendentes = todos
    .filter((l) => !l.pago && vencePorSi(l) && l.data <= dia(15))
    .sort((a, b) => (a.data < b.data ? -1 : 1))
    .slice(0, 6);
  const orcadas = categoriasDo(espaco, 'expense')
    .filter((c) => orcamentoDe(c, orcamentos) > 0)
    .map((c) => {
      const gasto = sumCurrency(doPeriodo.filter((l) => l.tipo === 'expense' && l.categoria === c.id).map((l) => l.value));
      const limite = orcamentoDe(c, orcamentos) * meses;
      return { c, gasto, limite, parte: gasto / limite };
    })
    .sort((a, b) => b.parte - a.parte)
    .slice(0, 5);

  const margem = soma.receitas ? (soma.saldo / soma.receitas) * 100 : 0;
  const varRec = percentChange(soma.receitas, ta.receitas);
  const varDesp = percentChange(soma.despesas, ta.despesas);
  const eixoMoeda = { format: (v: number) => moeda(v, { compact: true }) };

  const abrirCategoria = (id: string) => {
    acoes.pedirFiltro({ categoria: id });
    navegar(ROTAS.lancamentos);
  };
  const pagar = (l: Lancamento) => {
    acoes.marcarPago([l.id]);
    toast.success(l.tipo === 'income' ? t('paginas.finVisaoGeral.textos.recebimentoRegistrado') : t('paginas.finVisaoGeral.textos.pagamentoRegistrado'), `${tc(l.descricao)} · ${formatCurrency(l.value, { language: idioma })}`);
  };

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={t('paginas.finVisaoGeral.titulo')} icone="house" />

      <StatGroup>
        <Stat
          label={t('paginas.finVisaoGeral.textos.saldoEmContas')}
          icon="landmark"
          color="var(--chart-1)"
          value={moeda(saldoTotal)}
          trend={fins.map(saldoEm)}
          description={t('paginas.finVisaoGeral.textos.hojeSomandoNContas', { n: bancarias.length })}
          onClick={() => navegar(ROTAS.contas)}
        />
        <Stat label={empresa ? t('paginas.finVisaoGeral.textos.faturamento') : t('paginas.finVisaoGeral.textos.receitas')} icon="trending-up" color="var(--success-solid)" value={moeda(soma.receitas)} change={varRec ?? undefined} description={t('paginas.finVisaoGeral.textos.comparadoAoPeriodoAnterior')} />
        <Stat label={t('paginas.finVisaoGeral.textos.despesas')} icon="trending-down" color="var(--danger-solid)" value={moeda(soma.despesas)} change={varDesp ?? undefined} goodChange="low" description={t('paginas.finVisaoGeral.textos.comparadoAoPeriodoAnterior')} />
        <Stat
          label={empresa ? t('paginas.finVisaoGeral.textos.resultado') : t('paginas.finVisaoGeral.textos.economia')}
          icon={empresa ? 'chart-column' : 'piggy-bank'}
          color={soma.saldo >= 0 ? 'var(--chart-3)' : 'var(--danger-solid)'}
          value={moeda(soma.saldo, { sign: true })}
          description={soma.receitas ? `${formatPercent(margem, { language: idioma })} ${empresa ? tc('de margem') : tc('das receitas')}` : t('paginas.finVisaoGeral.textos.semReceitasNoPeriodo')}
        />
      </StatGroup>

      <div className="fin-grade fin-grade--graficos">
        <Card>
          <ComboChart
            title={t('paginas.finVisaoGeral.textos.entradasESaidasNos')}
            description={t('paginas.finVisaoGeral.textos.receitasDespesasEResultado', { valor: MES_CURTO.format(toDate(periodo.until)) })}
            data={serie}
            xAxis={{ key: 'mes', type: 'date', label: t('paginas.finVisaoGeral.textos.mes') }}
            yAxis={eixoMoeda}
            bars={[
              { key: 'receitas', label: t('paginas.finVisaoGeral.textos.receitas'), color: 'var(--chart-pos)' },
              { key: 'despesas', label: t('paginas.finVisaoGeral.textos.despesas'), color: 'var(--chart-neg)' },
            ]}
            rows={[{ key: 'resultado', label: t('paginas.finVisaoGeral.textos.resultado'), color: 'var(--chart-1)', axis: 'left' }]}
            height={260}
          />
        </Card>
        <Card>
          <DonutChart
            title={t('paginas.finVisaoGeral.textos.despesasPorCategoria')}
            description={t('paginas.finVisaoGeral.textos.cliqueNumaFatiaPara')}
            data={despesasCat.map((d) => ({ rotulo: tc(d.categoria.nome), valor: d.valor, cor: d.categoria.cor, id: d.categoria.id }))}
            labelKey="rotulo"
            valueKey="valor"
            colorKey="cor"
            maxSlices={7}
            format={(v) => moeda(v)}
            center={{ label: t('paginas.finVisaoGeral.textos.totalGasto'), value: moeda(soma.despesas) }}
            onSelect={(d) => abrirCategoria(d.id as string)}
            emptyText={t('paginas.finVisaoGeral.textos.nenhumaDespesaNoPeriodo')}
            legendPosition="below"
            height={210}
          />
        </Card>
      </div>

      <div className="fin-grade fin-grade--2">
        <Card
          title={t('paginas.finVisaoGeral.secoes.proximosVencimentos')}
          subtitle={t('paginas.finVisaoGeral.textos.atrasadosEDosProximos')}
          noBodyPadding
          footer={<Button label={t('paginas.finVisaoGeral.textos.verContasAPagar')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navegar(ROTAS.pagarReceber)} />}
        >
          {pendentes.length === 0 ? (
            <EmptyState title={t('paginas.finVisaoGeral.textos.tudoEmDia')} description={t('paginas.finVisaoGeral.textos.nadaVenceNosProximos')} icon="circle-check" />
          ) : (
            <ul className="fin-linhas">
              {pendentes.map((l) => (
                <li key={l.id} className="fin-linha">
                  <IconeCategoria categoria={categoria(l.categoria)} transferencia={l.tipo === 'transferencia'} />
                  <button type="button" className="fin-linha-texto" onClick={() => abrir(l)}>
                    <strong>{tc(l.descricao)}</strong>
                    <DueBadge dueDate={l.data} now={hoje()} soonDays={3} />
                  </button>
                  <Money value={l.value} type={l.tipo === 'transferencia' ? 'expense' : l.tipo} strong />
                  <RowAction icon="check" label={l.tipo === 'income' ? t('paginas.finVisaoGeral.textos.marcarComoRecebido') : t('paginas.finVisaoGeral.textos.marcarComoPago')} severity="primary" onClick={() => pagar(l)} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card
          title={t('paginas.finVisaoGeral.secoes.contas')}
          subtitle={t('paginas.finVisaoGeral.textos.saldoHoje')}
          noBodyPadding
          footer={
            <div className="fin-rodape-total">
              <span>{t('paginas.finVisaoGeral.textos.totalDisponivel')}</span>
              <Money value={saldoTotal} strong />
            </div>
          }
        >
          <ul className="fin-linhas">
            {contas.map((c) => {
              const saldo = saldoConta(c, todos);
              return (
                <li key={c.id} className="fin-linha">
                  <IconeConta conta={c} />
                  <button
                    type="button"
                    className="fin-linha-texto"
                    onClick={() => {
                      acoes.pedirFiltro({ conta: c.id });
                      navegar(ROTAS.lancamentos);
                    }}
                  >
                    <strong>{tc(c.nome)}</strong>
                    <small>
                      {tc(c.instituicao)} · {tc(TIPO_CONTA[c.tipo])}
                    </small>
                  </button>
                  {c.tipo === 'card' ? (
                    <span className="fin-linha-valor">{rico(t('paginas.finVisaoGeral.textos.fatura'))}<Money value={Math.max(0, -saldo)} strong />
                    </span>
                  ) : (
                    <Money value={saldo} colorize={saldo < 0} strong />
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card
          title={meses === 1 ? t('paginas.finVisaoGeral.secoes.orcamentoMes') : t('paginas.finVisaoGeral.secoes.orcamentoPeriodo')}
          subtitle={t('paginas.finVisaoGeral.textos.asCategoriasMaisPerto')}
          footer={<Button label={t('paginas.finVisaoGeral.textos.verOrcamento')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navegar(ROTAS.orcamento)} />}
        >
          <div className="fin-orc-lista">
            {orcadas.map(({ c, gasto, limite, parte }) => (
              <div key={c.id} className="fin-orc-item">
                <div className="fin-orc-topo">
                  <IconeCategoria categoria={c} tamanho="small" />
                  <span>{tc(c.nome)}</span>
                  <small>
                    <Money value={gasto} />{t('paginas.finVisaoGeral.textos.de')}<Money value={limite} cents={false} />
                  </small>
                </div>
                <Progress value={Math.min(100, parte * 100)} height="sm" color={parte > 1 ? 'danger' : parte > 0.85 ? 'warning' : 'success'} label={t('paginas.finVisaoGeral.textos.nomeValorDoOrcamento', { nome: c.nome, valor: formatPercent(parte * 100, { decimals: 0 , language: idioma }) })} />
              </div>
            ))}
          </div>
        </Card>

        <Card
          title={t('paginas.finVisaoGeral.secoes.ultimosLancamentos')}
          noBodyPadding
          footer={<Button label={t('paginas.finVisaoGeral.textos.verTodos')} appearance="text" icon="arrow-right" iconPosition="right" onClick={() => navegar(ROTAS.lancamentos)} />}
        >
          <ul className="fin-linhas">
            {todos
              .filter((l) => l.pago && l.data <= dia(0))
              .slice(-6)
              .reverse()
              .map((l) => (
                <li key={l.id} className="fin-linha">
                  <IconeCategoria categoria={categoria(l.categoria)} transferencia={l.tipo === 'transferencia'} />
                  <button type="button" className="fin-linha-texto" onClick={() => abrir(l)}>
                    <strong>{tc(l.descricao)}</strong>
                    <small>
                      {dataBr(l.data)} · {l.tipo === 'transferencia' ? tc('Transferência') : tc(categoria(l.categoria)?.nome)}
                    </small>
                  </button>
                  <Money value={l.value} type={l.tipo === 'transferencia' ? 'neutral' : l.tipo} strong />
                </li>
              ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
