import { useState } from 'react';
import { Alert, Card, ChoiceGroup, LineChart, Stat, StatGroup, Table, Money, toDate, sumCurrency } from '../../../../src';
import { dia, type Lancamento } from './dados';
import { CabecalhoFinancas, dataBr, useMoeda } from './comum';
import { contasDo, doEspaco, efeito, saldoConta, useFinancas } from './estado';
import { useT } from '../../../i18n/useT';
import { dataNoIdioma } from '../../../i18n/formatos';

type Horizonte = '30' | '60' | '90';
const PASSADO = 30;
const CURTA = dataNoIdioma({ day: '2-digit', month: '2-digit' });

interface Semana {
  id: string;
  de: string;
  ate: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

export function FluxoCaixa() {
  const { t, tc } = useT();
  const { espaco, lancamentos } = useFinancas();
  const moeda = useMoeda();
  const [horizonte, setHorizonte] = useState<Horizonte>('60');
  const futuro = Number(horizonte);
  const todos = doEspaco(lancamentos, espaco);
  // caixa = contas com liquidez (sem investimentos nem cartões: a fatura entra quando é paga)
  const caixa = contasDo(espaco).filter((c) => c.tipo !== 'card' && c.tipo !== 'investimento');
  const ids = new Set(caixa.map((c) => c.id));
  const mexe = (l: Lancamento) => sumCurrency(caixa.map((c) => efeito(l, c.id)));
  const toca = (l: Lancamento) => ids.has(l.conta) || (!!l.contaDestino && ids.has(l.contaDestino));
  const hoje = dia(0);

  const saldoHoje = sumCurrency(caixa.map((c) => saldoConta(c, todos)));
  // previstos: tudo o que está pendente; o atrasado conta como se saísse hoje
  const previstos = todos.filter((l) => !l.pago && toca(l) && l.data <= dia(futuro));
  const previstoNo = (d: string) => previstos.filter((l) => (l.data < hoje ? hoje : l.data) === d);

  const pontos: { dia: string; realizado: number | null; projetado: number | null }[] = [];
  for (let i = -PASSADO; i < 0; i++) pontos.push({ dia: dia(i), realizado: sumCurrency(caixa.map((c) => saldoConta(c, todos, dia(i)))), projetado: null });
  let acumulado = saldoHoje;
  const projecao: { dia: string; saldo: number }[] = [];
  for (let i = 0; i <= futuro; i++) {
    const d = dia(i);
    acumulado = sumCurrency([acumulado, ...previstoNo(d).map(mexe)]);
    projecao.push({ dia: d, saldo: acumulado });
    // hoje aparece nas duas linhas: uma continua a outra
    pontos.push({ dia: d, realizado: i === 0 ? saldoHoje : null, projetado: acumulado });
  }
  const entradas = sumCurrency(previstos.map(mexe).filter((v) => v > 0));
  const saidas = sumCurrency(previstos.map(mexe).filter((v) => v < 0).map((v) => -v));
  const menor = projecao.reduce((a, b) => (b.saldo < a.saldo ? b : a), projecao[0]);
  const final = projecao[projecao.length - 1].saldo;

  const semanas: Semana[] = [];
  for (let i = 0; i <= futuro; i += 7) {
    const de = dia(i);
    const ate = dia(Math.min(futuro, i + 6));
    const daSemana = previstos.filter((l) => {
      const d = l.data < hoje ? hoje : l.data;
      return d >= de && d <= ate;
    });
    const valores = daSemana.map(mexe);
    semanas.push({
      id: de,
      de,
      ate,
      entradas: sumCurrency(valores.filter((v) => v > 0)),
      saidas: sumCurrency(valores.filter((v) => v < 0).map((v) => -v)),
      saldo: projecao.find((p) => p.dia === ate)!.saldo,
    });
  }

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas
        titulo={t('paginas.finFluxoCaixa.titulo')}
        icone="chart-line"
        semPeriodo
        acoes={
          <ChoiceGroup<Horizonte>
            ariaLabel={tc("Projetar")}
            options={[
              { value: '30', label: t('paginas.finFluxoCaixa.textos.t30Dias') },
              { value: '60', label: t('paginas.finFluxoCaixa.textos.t60Dias') },
              { value: '90', label: t('paginas.finFluxoCaixa.textos.t90Dias') },
            ]}
            value={horizonte}
            onChange={setHorizonte}
          />
        }
      >{t('paginas.finFluxoCaixa.textos.saldoDasContasCom')}{caixa.map((c) => tc(c.nome)).join(', ')}{t('paginas.finFluxoCaixa.textos.nosUltimosPassadoDias', { PASSADO })}</CabecalhoFinancas>

      {menor.saldo < 0 && (
        <Alert severity="danger" title={t('paginas.finFluxoCaixa.textos.oCaixaFicaNegativo', { valor: dataBr(menor.dia) })}>{t('paginas.finFluxoCaixa.textos.aProjecaoChegaA')}{moeda(menor.saldo)}{t('paginas.finFluxoCaixa.textos.antecipeRecebimentosAdiePagamentos')}</Alert>
      )}

      <StatGroup>
        <Stat label={t('paginas.finFluxoCaixa.textos.saldoHoje')} icon="wallet" color="var(--chart-1)" value={moeda(saldoHoje)} />
        <Stat label={t('paginas.finFluxoCaixa.textos.entradasPrevistas')} icon="trending-up" color="var(--success-solid)" value={moeda(entradas)} description={t('paginas.finFluxoCaixa.textos.proximosFuturoDias', { futuro })} />
        <Stat label={t('paginas.finFluxoCaixa.textos.saidasPrevistas')} icon="trending-down" color="var(--danger-solid)" value={moeda(saidas)} description={t('paginas.finFluxoCaixa.textos.proximosFuturoDias', { futuro })} />
        <Stat
          label={t('paginas.finFluxoCaixa.textos.menorSaldoPrevisto')}
          icon={menor.saldo < 0 ? 'circle-alert' : 'shield-check'}
          color={menor.saldo < 0 ? 'var(--danger-solid)' : 'var(--chart-3)'}
          value={moeda(menor.saldo)}
          description={t('paginas.finFluxoCaixa.textos.emValorTerminaCom', { valor: dataBr(menor.dia), valor2: moeda(final, { cents: false }) })}
        />
      </StatGroup>

      <Card>
        <LineChart
          title={t('paginas.finFluxoCaixa.textos.saldoDiarioRealizadoE')}
          description={t('paginas.finFluxoCaixa.textos.saldoDeHojeValor', { valor: moeda(saldoHoje), valor2: moeda(menor.saldo), valor3: dataBr(menor.dia) })}
          data={pontos}
          xAxis={{ key: 'dia', type: 'date', label: t('paginas.finFluxoCaixa.textos.dia') }}
          yAxis={{ format: (v) => moeda(v, { compact: true }) }}
          series={[
            { key: 'realizado', label: t('paginas.finFluxoCaixa.textos.realizado'), color: 'var(--chart-1)' },
            { key: 'projetado', label: t('paginas.finFluxoCaixa.textos.projetado'), color: 'var(--chart-1)', dashed: true },
          ]}
          bands={[{ from: hoje, until: dia(futuro), label: t('paginas.finFluxoCaixa.textos.projecao') }]}
          references={menor.saldo < 0 ? [{ value: 0, label: t('paginas.finFluxoCaixa.textos.zero') }] : undefined}
          points={false}
          area
          height={300}
        />
      </Card>

      <Card title={t('paginas.finFluxoCaixa.secoes.semanaASemana')} noBodyPadding>
        <Table<Semana>
          label={t('paginas.finFluxoCaixa.textos.projecaoPorSemana')}
          rows={semanas}
          columns={[
            {
              field: 'de',
              label: t('paginas.finFluxoCaixa.textos.semana'),
              featured: true,
              format: (_v, s) => `${CURTA.format(toDate(s.de))} a ${CURTA.format(toDate(s.ate))}`,
            },
            { field: 'entradas', label: t('paginas.finFluxoCaixa.textos.entradas'), align: 'right', render: (s) => <Money value={s.entradas} type={s.entradas ? 'income' : 'neutral'} /> },
            { field: 'saidas', label: t('paginas.finFluxoCaixa.textos.saidas'), align: 'right', render: (s) => <Money value={s.saidas} type={s.saidas ? 'expense' : 'neutral'} /> },
            { field: 'saldo', label: t('paginas.finFluxoCaixa.textos.saldoNoFim'), align: 'right', render: (s) => <Money value={s.saldo} colorize={s.saldo < 0} strong /> },
          ]}
        />
      </Card>
    </div>
  );
}
