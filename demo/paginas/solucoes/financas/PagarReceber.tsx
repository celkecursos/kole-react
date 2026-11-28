import { useState } from 'react';
import { Button, Card, ChoiceGroup, PillFilter, Stat, StatGroup, Status, Money, EmptyState, daysBetween, formatCurrency, toDate, sumCurrency, useToast } from '../../../../src';
import { CONTATOS, hoje, type Lancamento } from './dados';
import { CabecalhoFinancas, IconeCategoria, useEditorLancamento, useMoeda } from './comum';
import { SITUACOES, acoes, aReceber, categoria, conta, doEspaco, qtdLancamentos, situacao, useFinancas, vencePorSi } from './estado';
import { useT } from '../../../i18n/useT';

type Lado = 'pagar' | 'receber';
type Janela = 'atrasados' | 'today' | 'week' | 'month' | 'all';

const JANELAS: { valor: Janela; rotulo: string; ate?: number; de?: number }[] = [
  { valor: 'atrasados', rotulo: 'Atrasados', ate: -1 },
  { valor: 'today', rotulo: 'Hoje', de: 0, ate: 0 },
  { valor: 'week', rotulo: 'Próximos 7 dias', ate: 7 },
  { valor: 'month', rotulo: 'Próximos 30 dias', ate: 30 },
  { valor: 'all', rotulo: 'Todos' },
];

const naJanela = (j: Janela, dias: number) => {
  const x = JANELAS.find((o) => o.valor === j)!;
  return (x.de === undefined || dias >= x.de) && (x.ate === undefined || dias <= x.ate);
};

export function PagarReceber() {
  const { t, idioma, tc } = useT();
  const { espaco, lancamentos } = useFinancas();
  const moeda = useMoeda();
  const toast = useToast();
  const abrir = useEditorLancamento();
  const [lado, setLado] = useState<Lado>('pagar');
  const [janela, setJanela] = useState<Janela>('month');
  const agora = hoje();

  const pendentes = doEspaco(lancamentos, espaco).filter((l) => !l.pago && vencePorSi(l));
  const doLado = pendentes.filter((l) => (lado === 'receber' ? aReceber(l) : !aReceber(l)));
  const dias = (l: Lancamento) => daysBetween(agora, l.data);
  const soma = (lista: Lancamento[]) => sumCurrency(lista.map((l) => l.value));
  const contar = (j: Janela) => doLado.filter((l) => naJanela(j, dias(l)));
  const visiveis = contar(janela);

  // groups: one per date (overdue ones together at the top)
  const grupos: { chave: string; titulo: string; itens: Lancamento[]; atrasado?: boolean }[] = [];
  for (const l of visiveis) {
    const atrasado = dias(l) < 0;
    const chave = atrasado ? 'atrasados' : l.data;
    let g = grupos.find((x) => x.chave === chave);
    if (!g) {
      const d = dias(l);
      const nome = atrasado ? tc('Atrasados') : d === 0 ? tc('Hoje') : d === 1 ? tc('Amanhã') : new Intl.DateTimeFormat(idioma, { weekday: 'long', day: 'numeric', month: 'long' }).format(toDate(l.data));
      g = { chave, titulo: nome[0].toUpperCase() + nome.slice(1), itens: [], atrasado };
      grupos.push(g);
    }
    g.itens.push(l);
  }

  const baixar = (l: Lancamento) => {
    acoes.marcarPago([l.id]);
    toast.success(l.tipo === 'income' ? t('paginas.finPagarReceber.textos.recebimentoRegistrado') : t('paginas.finPagarReceber.textos.pagamentoRegistrado'), `${tc(l.descricao)} · ${formatCurrency(l.value, { language: idioma })}`);
  };

  const totalPagar = soma(pendentes.filter((l) => !aReceber(l) && dias(l) <= 30));
  const totalReceber = soma(pendentes.filter((l) => aReceber(l) && dias(l) <= 30));

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={t('paginas.finPagarReceber.titulo')} icone="calendar-range" semPeriodo />

      <ChoiceGroup<Lado>
        ariaLabel={tc("Mostrar")}
        className="fin-lado"
        options={[
          { value: 'pagar', label: t('paginas.finPagarReceber.textos.aPagarValor', { valor: moeda(totalPagar, { cents: false }) }) },
          { value: 'receber', label: t('paginas.finPagarReceber.textos.aReceberValor', { valor: moeda(totalReceber, { cents: false }) }) },
        ]}
        value={lado}
        onChange={setLado}
      />

      <StatGroup>
        <Stat label={t('paginas.finPagarReceber.textos.atrasados')} icon="circle-alert" color="var(--danger-solid)" value={moeda(soma(contar('atrasados')))} description={qtdLancamentos(contar('atrasados').length, tc)} onClick={() => setJanela('atrasados')} />
        <Stat label={t('paginas.finPagarReceber.textos.vencemHoje')} icon="clock" color="var(--warning-solid)" value={moeda(soma(contar('today')))} description={qtdLancamentos(contar('today').length, tc)} onClick={() => setJanela('today')} />
        <Stat label={t('paginas.finPagarReceber.textos.proximos7Dias')} icon="calendar" color="var(--info-solid)" value={moeda(soma(contar('week').filter((l) => dias(l) >= 0)))} description={qtdLancamentos(contar('week').filter((l) => dias(l) >= 0).length, tc)} onClick={() => setJanela('week')} />
        <Stat label={t('paginas.finPagarReceber.textos.proximos30Dias')} icon="calendar-range" color="var(--chart-1)" value={moeda(soma(contar('month').filter((l) => dias(l) >= 0)))} description={qtdLancamentos(contar('month').filter((l) => dias(l) >= 0).length, tc)} onClick={() => setJanela('month')} />
      </StatGroup>

      <PillFilter<Janela>
        label={t('paginas.finPagarReceber.textos.vencimento')}
        layout="scroll"
        value={janela}
        onChange={setJanela}
        options={JANELAS.map((j) => ({ value: j.valor, label: `${tc(j.rotulo)} (${contar(j.valor).length})` }))}
      />

      <Card noBodyPadding>
        {grupos.length === 0 ? (
          <EmptyState
            title={lado === 'pagar' ? t('paginas.finPagarReceber.textos.nadaAPagarAqui') : t('paginas.finPagarReceber.textos.nadaAReceberAqui')}
            description={t('paginas.finPagarReceber.textos.nenhumLancamentoPendenteNesta')}
            icon="circle-check"
          >
            <Button label={lado === 'pagar' ? t('paginas.finPagarReceber.textos.novaDespesa') : t('paginas.finPagarReceber.textos.novaReceita')} icon="plus" onClick={() => abrir(lado === 'pagar' ? 'expense' : 'income', { pago: false })} />
          </EmptyState>
        ) : (
          grupos.map((g) => (
            <section key={g.chave} className="fin-grupo" aria-labelledby={`fin-g-${g.chave}`}>
              <header className={`fin-grupo-cab${g.atrasado ? ' is-atrasado' : ''}`}>
                <h3 id={`fin-g-${g.chave}`}>{tc(g.titulo)}</h3>
                <span>
                  {g.itens.length} · <Money value={soma(g.itens)} strong />
                </span>
              </header>
              <ul className="fin-linhas">
                {g.itens.map((l) => {
                  const s = SITUACOES[situacao(l)];
                  const contato = CONTATOS.find((c) => c.id === l.contato);
                  const d = dias(l);
                  return (
                    <li key={l.id} className="fin-linha">
                      <IconeCategoria categoria={categoria(l.categoria)} transferencia={l.tipo === 'transferencia'} />
                      <button type="button" className="fin-linha-texto" onClick={() => abrir(l)}>
                        <strong>{tc(l.descricao)}</strong>
                        <small>
                          {[l.tipo === 'transferencia' ? tc('Pagamento de fatura') : categoria(l.categoria)?.nome, contato?.nome, conta(l.conta)?.nome].filter(Boolean).join(' · ')}
                          {l.parcela && ` · ${t('paginas.finPagarReceber.textos.parcelaN', { numero: l.parcela.numero, total: l.parcela.total })}`}
                        </small>
                      </button>
                      {d < 0 && <Status label={t('paginas.finPagarReceber.textos.rotuloHaVV2', { rotulo: s.rotulo, v: -d, v2: d === -1 ? 'dia' : 'dias' })} severity={s.severidade} icon={s.icone} className="fin-linha-status" />}
                      <Money value={l.value} type={lado === 'receber' ? 'income' : 'expense'} strong />
                      <Button label={lado === 'receber' ? t('paginas.finPagarReceber.textos.receber') : t('paginas.finPagarReceber.textos.pagar')} icon="check" size="small" appearance="soft" severity="success" onClick={() => baixar(l)} aria-label={`${lado === 'receber' ? tc('Receber') : tc('Pagar')} ${tc(l.descricao)}`} />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </Card>
    </div>
  );
}
