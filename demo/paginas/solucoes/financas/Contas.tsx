import type { CSSProperties } from 'react';
import { Button, Card, Stat, StatGroup, Sparkline, Progress, Money, formatCurrency, formatPercent, sumCurrency, useToast } from '../../../../src';
import { dia, hoje, type Conta } from './dados';
import { CabecalhoFinancas, IconeConta, TIPO_CONTA, dataBr, useEditorLancamento, useMoeda } from './comum';
import { acoes, contasDo, doEspaco, saldoConta, useFinancas } from './estado';
import { ROTAS } from './rotas';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

/** Próxima data com o dia `d` (hoje conta). */
function proximoDia(d: number): string {
  const h = hoje();
  const neste = new Date(h.getFullYear(), h.getMonth(), d);
  return dia(Math.round(((neste >= h ? neste : new Date(h.getFullYear(), h.getMonth() + 1, d)).getTime() - h.getTime()) / 86_400_000));
}

/** O cartão desenhado: banco, final do número e titular. Decorativo (as informações estão ao lado, em texto). */
function CartaoCredito({ conta, titular }: { conta: Conta; titular: string }) {
  const { tc } = useT();
  return (
    <div className="fin-cartao" style={{ '--fin-cor': conta.cor } as CSSProperties} aria-hidden="true">
      <div className="fin-cartao-topo">
        <strong>{tc(conta.instituicao)}</strong>
        <span className="fin-cartao-chip" />
      </div>
      <div className="fin-cartao-numero">•••• •••• •••• {conta.final}</div>
      <div className="fin-cartao-base">
        <span>{titular}</span>
        <span className="fin-cartao-bandeira">
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}

export function Contas({ navegar }: { navegar: (r: string) => void }) {
  const { t, idioma, tc } = useT();
  const { espaco, lancamentos } = useFinancas();
  const moeda = useMoeda();
  const toast = useToast();
  const abrir = useEditorLancamento();
  const todos = doEspaco(lancamentos, espaco);
  const contas = contasDo(espaco);
  const bancarias = contas.filter((c) => c.tipo !== 'card');
  const cartoes = contas.filter((c) => c.tipo === 'card');
  const saldos = new Map(contas.map((c) => [c.id, saldoConta(c, todos)]));
  const disponivel = sumCurrency(bancarias.filter((c) => c.tipo !== 'investimento').map((c) => saldos.get(c.id)!));
  const investido = sumCurrency(bancarias.filter((c) => c.tipo === 'investimento').map((c) => saldos.get(c.id)!));
  const faturas = sumCurrency(cartoes.map((c) => Math.max(0, -saldos.get(c.id)!)));
  const limite = sumCurrency(cartoes.map((c) => c.limite ?? 0));
  const titular = espaco === 'empresa' ? 'ESTÚDIO AURORA' : 'GABRIELLY R. SILVA';

  const extrato = (c: Conta) => {
    acoes.pedirFiltro({ conta: c.id });
    navegar(ROTAS.lancamentos);
  };

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas
        titulo={t('paginas.finContas.titulo')}
        icone="landmark"
        semPeriodo
        acoes={<Button label={t('paginas.finContas.textos.novaConta')} icon="plus" onClick={() => toast.info(t('paginas.finContas.textos.novaConta'), t('paginas.finContas.textos.aquiEntrariaOCadastro'))} />}
      />

      <StatGroup>
        <Stat label={t('paginas.finContas.textos.disponivel')} icon="wallet" color="var(--chart-1)" value={moeda(disponivel)} description={t('paginas.finContas.textos.contasPoupancaEDinheiro')} />
        <Stat label={t('paginas.finContas.textos.investido')} icon="trending-up" color="var(--chart-3)" value={moeda(investido)} description={t('paginas.finContas.textos.aplicacoesComLiquidez')} />
        <Stat label={t('paginas.finContas.textos.faturasAbertas')} icon="credit-card" color="var(--warning-solid)" value={moeda(faturas)} description={`${cartoes.length} ${cartoes.length === 1 ? tc('cartão') : tc('cartões')}`} />
        <Stat label={t('paginas.finContas.textos.limiteDisponivel')} icon="shield-check" color="var(--success-solid)" value={moeda(Math.max(0, limite - faturas))} description={t('paginas.finContas.textos.deValor', { valor: moeda(limite, { cents: false }) })} />
      </StatGroup>

      <h2 className="fin-titulo-secao">{t('paginas.finContas.textos.contas')}</h2>
      <div className="fin-grade fin-grade--contas">
        {bancarias.map((c) => {
          // saldo de cada um dos últimos 30 dias: a forma da tendência
          const serie = Array.from({ length: 30 }, (_, i) => saldoConta(c, todos, dia(i - 29)));
          const saldo = saldos.get(c.id)!;
          const mes = serie[0] ? ((saldo - serie[0]) / Math.abs(serie[0])) * 100 : 0;
          return (
            <Card key={c.id} className="fin-conta">
              <div className="fin-conta-topo">
                <IconeConta conta={c} />
                <div>
                  <strong>{tc(c.nome)}</strong>
                  <small>
                    {tc(c.instituicao)} · {tc(TIPO_CONTA[c.tipo])}
                  </small>
                </div>
              </div>
              <Money value={saldo} size="accent" colorize={saldo < 0} />
              <small className="fin-conta-var">{formatPercent(mes, { sign: true , language: idioma })}{t('paginas.finContas.textos.em30Dias')}</small>
              <Sparkline values={serie} className="fin-conta-mini" />
              <div className="fin-conta-acoes">
                <Button label={t('paginas.finContas.textos.extrato')} icon="list" size="small" appearance="outline" severity="secondary" onClick={() => extrato(c)} />
                <Button
                  label={t('paginas.finContas.textos.transferir')}
                  icon="arrow-left-right"
                  size="small"
                  appearance="text"
                  severity="secondary"
                  onClick={() => abrir('transferencia', { conta: c.id, pago: true, descricao: t('paginas.finContas.textos.transferencia') })}
                />
              </div>
            </Card>
          );
        })}
      </div>

      <h2 className="fin-titulo-secao">{t('paginas.finContas.textos.cartoesDeCredito')}</h2>
      <div className="fin-grade fin-grade--cartoes">
        {cartoes.map((c) => {
          const fatura = Math.max(0, -saldos.get(c.id)!);
          const usado = c.limite ? fatura / c.limite : 0;
          const pendente = todos.find((l) => l.tipo === 'transferencia' && l.contaDestino === c.id && !l.pago);
          return (
            <Card key={c.id} className="fin-cartao-card">
              <CartaoCredito conta={c} titular={titular} />
              <div className="fin-cartao-info">
                <div>{rico(t('paginas.finContas.textos.faturaAtual'))}<Money value={fatura} size="accent" />
                </div>
                <Progress
                  value={Math.min(100, usado * 100)}
                  height="sm"
                  color={usado > 0.9 ? 'danger' : usado > 0.7 ? 'warning' : 'primary'}
                  label={t('paginas.finContas.textos.limiteUsadoValor', { valor: formatPercent(usado * 100, { decimals: 0 , language: idioma }) })}
                />
                <div className="fin-cartao-limite">
                  <span>{t('paginas.finContas.textos.usado')}<Money value={fatura} />
                  </span>
                  <span>{t('paginas.finContas.textos.limite')}<Money value={c.limite ?? 0} cents={false} />
                  </span>
                </div>
                <dl className="fin-cartao-datas">
                  <div>
                    <dt>{t('paginas.finContas.textos.fecha')}</dt>
                    <dd>{dataBr(proximoDia(c.fechamento ?? 1))}</dd>
                  </div>
                  <div>
                    <dt>{t('paginas.finContas.textos.vence')}</dt>
                    <dd>{dataBr(pendente?.data ?? proximoDia(c.vencimento ?? 10))}</dd>
                  </div>
                </dl>
                <div className="fin-conta-acoes">
                  {pendente ? (
                    <Button
                      label={t('paginas.finContas.textos.pagarFaturaDeValor', { valor: moeda(pendente.value) })}
                      icon="check"
                      size="small"
                      onClick={() => {
                        acoes.marcarPago([pendente.id]);
                        toast.success(t('paginas.finContas.textos.faturaPaga'), `${tc(c.nome)} · ${formatCurrency(pendente.value, { language: idioma })}`);
                      }}
                    />
                  ) : (
                    <Button
                      label={t('paginas.finContas.textos.pagarFatura')}
                      icon="check"
                      size="small"
                      disabled={fatura === 0}
                      onClick={() => abrir('transferencia', { conta: bancarias[0].id, contaDestino: c.id, value: fatura, pago: true, descricao: t('paginas.finContas.textos.faturaNome', { nome: c.nome }) })}
                    />
                  )}
                  <Button label={t('paginas.finContas.textos.compras')} icon="list" size="small" appearance="outline" severity="secondary" onClick={() => extrato(c)} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
