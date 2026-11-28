import { useState } from 'react';
import {
  Button,
  CurrencyField,
  Card,
  BarChart,
  Stat,
  StatGroup,
  DropdownMenu,
  Progress,
  Money,
  daysBetween,
  formatCurrency,
  formatPercent,
  monthsInPeriod,
  inPeriod,
  toDate,
  periodLabel,
  sumCurrency,
  useToast,
} from '../../../../src';
import { dia, hoje, type Categoria } from './dados';
import { CabecalhoFinancas, IconeCategoria, useMoeda } from './comum';
import { acoes, categoriasDo, doEspaco, noIntervalo, orcamentoDe, useFinancas } from './estado';
import { ROTAS } from './rotas';
import { useT } from '../../../i18n/useT';

function EditarOrcamento({ categoria, valor }: { categoria: Categoria; valor: number }) {
  const { t, idioma } = useT();
  const toast = useToast();
  const [novo, setNovo] = useState<number | null>(valor);
  return (
    <DropdownMenu icon="pencil" aria-label={t('paginas.finOrcamento.textos.mudarOOrcamentoDe', { nome: categoria.nome })} tooltip={t('paginas.finOrcamento.textos.mudarOOrcamento')} noArrow appearance="text" severity="secondary" size="small" align="end" closeOn="outside">
      {(fechar) => (
        <form
          className="fin-orc-editar"
          onSubmit={(e) => {
            e.preventDefault();
            if (novo === null || novo < 0) return;
            acoes.definirOrcamento(categoria.id, novo);
            toast.success(t('paginas.finOrcamento.textos.orcamentoAtualizado'), t('paginas.finOrcamento.textos.nomeValorPorMes', { nome: categoria.nome, valor: formatCurrency(novo, { language: idioma }) }));
            fechar();
          }}
        >
          <CurrencyField label={t('paginas.finOrcamento.textos.nomePorMes', { nome: categoria.nome })} value={novo} onChange={setNovo} autoFocus />
          <Button type="submit" label={t('paginas.finOrcamento.textos.salvar')} size="small" />
        </form>
      )}
    </DropdownMenu>
  );
}

export function Orcamento({ navegar }: { navegar: (r: string) => void }) {
  const { t, idioma, tc } = useT();
  const { espaco, periodo, lancamentos, orcamentos } = useFinancas();
  const moeda = useMoeda();
  const meses = monthsInPeriod(periodo).length;
  const doPeriodo = noIntervalo(doEspaco(lancamentos, espaco), periodo);

  const linhas = categoriasDo(espaco, 'expense').map((c) => {
    const gasto = sumCurrency(doPeriodo.filter((l) => l.tipo === 'expense' && l.categoria === c.id).map((l) => l.value));
    const mensal = orcamentoDe(c, orcamentos);
    const limite = mensal * meses;
    return { c, gasto, mensal, limite, parte: limite ? gasto / limite : 0 };
  });
  const orcado = sumCurrency(linhas.map((l) => l.limite));
  const gasto = sumCurrency(linhas.map((l) => l.gasto));
  const passaram = linhas.filter((l) => l.limite && l.gasto > l.limite);

  // the expected pace: how much of the period has gone by
  const emAndamento = inPeriod(hoje(), periodo);
  const total = daysBetween(periodo.from, periodo.until) + 1;
  const passados = emAndamento ? daysBetween(periodo.from, dia(0)) + 1 : toDate(periodo.until) < hoje() ? total : 0;
  const ritmo = (passados / total) * 100;

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={t('paginas.finOrcamento.titulo')} icone="target" />

      <StatGroup>
        <Stat label={t('paginas.finOrcamento.textos.orcado')} icon="target" color="var(--chart-1)" value={moeda(orcado, { cents: false })} description={meses === 1 ? t('paginas.finOrcamento.textos.paraOMes') : t('paginas.finOrcamento.textos.paraMesesMeses', { meses })} />
        <Stat label={t('paginas.finOrcamento.textos.gasto')} icon="trending-down" color="var(--danger-solid)" value={moeda(gasto)} description={t('paginas.finOrcamento.textos.valorDoOrcadoCom', { valor: formatPercent(orcado ? (gasto / orcado) * 100 : 0, { decimals: 0 , language: idioma }) })} />
        <Stat label={t('paginas.finOrcamento.textos.disponivel')} icon="wallet" color="var(--success-solid)" value={moeda(Math.max(0, orcado - gasto))} description={emAndamento ? t('paginas.finOrcamento.textos.vDiasAteO', { v: total - passados }) : periodLabel(periodo, { language: idioma })} />
        <Stat
          label={t('paginas.finOrcamento.textos.acimaDoLimite')}
          icon="circle-alert"
          color={passaram.length ? 'var(--danger-solid)' : 'var(--success-solid)'}
          value={String(passaram.length)}
          description={passaram.length ? passaram.map((l) => tc(l.c.nome)).join(', ') : t('paginas.finOrcamento.textos.nenhumaCategoriaEstourou')}
        />
      </StatGroup>

      <Card title={t('paginas.finOrcamento.secoes.porCategoria')} subtitle={emAndamento ? t('paginas.finOrcamento.textos.aMarcaNaBarra', { valor: formatPercent(ritmo, { decimals: 0 , language: idioma }) }) : undefined}>
        <ul className="fin-orc-tabela">
          {linhas.map(({ c, gasto: g, mensal, limite, parte }) => {
            const resta = sumCurrency([limite, -g]);
            // fixed bills go out at the start of the month: the pace is only a reference, the color follows the limit
            const cor = parte > 1 ? 'danger' : parte >= 0.9 ? 'warning' : 'success';
            return (
              <li key={c.id} className="fin-orc-linha">
                <IconeCategoria categoria={c} />
                <div className="fin-orc-corpo">
                  <div className="fin-orc-topo">
                    <button type="button" className="fin-link" onClick={() => {
                      acoes.pedirFiltro({ categoria: c.id });
                      navegar(ROTAS.lancamentos);
                    }}>
                      {tc(c.nome)}
                    </button>
                    <small>
                      <Money value={g} strong />{t('paginas.finOrcamento.textos.de')}<Money value={limite} cents={false} />
                    </small>
                  </div>
                  <Progress value={Math.min(100, parte * 100)} height="sm" color={cor} milestones={emAndamento ? [ritmo] : undefined} label={t('paginas.finOrcamento.textos.nomeValorDoOrcamento', { nome: c.nome, valor: formatPercent(parte * 100, { decimals: 0 , language: idioma }) })} />
                  <small className={`fin-orc-resta${resta < 0 ? ' is-passou' : ''}`}>
                    {limite === 0 ? tc('Sem orçamento') : resta >= 0 ? <>{t('paginas.finOrcamento.textos.restam')}<Money value={resta} /></> : <>{t('paginas.finOrcamento.textos.passou')}<Money value={-resta} /></>}
                  </small>
                </div>
                <EditarOrcamento categoria={c} valor={mensal} />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <BarChart
          title={t('paginas.finOrcamento.textos.gastoEOrcamentoPor')}
          orientation="horizontal"
          data={linhas.map((l) => ({ categoria: l.c.nome, orcado: l.limite, gasto: l.gasto }))}
          xAxis={{ key: 'categoria', type: 'category', label: t('paginas.finOrcamento.textos.categoria') }}
          yAxis={{ format: (v) => moeda(v, { compact: true }) }}
          series={[
            { key: 'orcado', label: t('paginas.finOrcamento.textos.orcado'), color: 'var(--t5)' },
            { key: 'gasto', label: t('paginas.finOrcamento.textos.gasto'), color: 'var(--chart-1)' },
          ]}
          height={Math.max(260, linhas.length * 44)}
        />
      </Card>
    </div>
  );
}
