import { useEffect, useMemo, useState, type Key } from 'react';
import {
  RowAction,
  Badge,
  Button,
  SelectField,
  TextField,
  PillFilter,
  Icon,
  Status,
  Table,
  Money,
  formatCurrency,
  normalize,
  periodLabel,
  useConfirm,
  useToast,
  type Sort,
} from '../../../../src';
import { CENTROS_CUSTO, CONTATOS, type Lancamento, type TipoLancamento } from './dados';
import { CabecalhoFinancas, IconeCategoria, dataBr, useEditorLancamento } from './comum';
import { SITUACOES, acoes, categoria, categoriasDo, conta, contasDo, doEspaco, noIntervalo, situacao, totais, useFinancas, type Situacao } from './estado';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

type FiltroTipo = 'all' | TipoLancamento;
type FiltroSituacao = 'pagos' | 'pendentes' | 'atrasados';

interface Criterios {
  busca: string;
  tipo: FiltroTipo;
  conta: string | null;
  categoria: string | null;
  situacao: FiltroSituacao | null;
  centro: string | null;
  contato: string | null;
}

const VAZIO: Criterios = { busca: '', tipo: 'all', conta: null, categoria: null, situacao: null, centro: null, contato: null };
const POR_PAGINA = 15;

const naSituacao = (f: FiltroSituacao, s: Situacao) => (f === 'pagos' ? s === 'pago' || s === 'recebido' : f === 'atrasados' ? s === 'overdue' : s === 'pendente' || s === 'today' || s === 'overdue');

export function Lancamentos() {
  const { t, idioma, tc } = useT();
  const { espaco, periodo, lancamentos, filtroInicial } = useFinancas();
  const toast = useToast();
  const confirmar = useConfirm();
  const abrir = useEditorLancamento();
  const empresa = espaco === 'empresa';
  // a filter requested by another screen (chart slice, account) applies on open
  const [f, setF] = useState<Criterios>(() => ({ ...VAZIO, ...filtroInicial }));
  const [pagina, setPagina] = useState(1);
  const [ordem, setOrdem] = useState<Sort | null>({ field: 'data', direction: 'desc' });
  const [selecionados, setSelecionados] = useState<Key[]>([]);
  useEffect(() => {
    if (filtroInicial) acoes.pedirFiltro(null);
  }, [filtroInicial]);
  // switching space resets the filters (accounts and categories are different)
  const [espacoDoFiltro, setEspacoDoFiltro] = useState(espaco);
  if (espacoDoFiltro !== espaco) {
    setEspacoDoFiltro(espaco);
    setF(VAZIO);
    setSelecionados([]);
    setPagina(1);
  }

  const mudar = (p: Partial<Criterios>) => {
    setF((x) => ({ ...x, ...p }));
    setPagina(1);
    setSelecionados([]);
  };

  const doPeriodo = noIntervalo(doEspaco(lancamentos, espaco), periodo);
  const filtrados = useMemo(() => {
    const termo = normalize(f.busca.trim());
    let l = doPeriodo.filter(
      (x) =>
        (f.tipo === 'all' || x.tipo === f.tipo) &&
        (!f.conta || x.conta === f.conta || x.contaDestino === f.conta) &&
        (!f.categoria || x.categoria === f.categoria) &&
        (!f.situacao || naSituacao(f.situacao, situacao(x))) &&
        (!f.centro || x.centroCusto === f.centro) &&
        (!f.contato || x.contato === f.contato) &&
        (!termo || normalize(`${tc(x.descricao)} ${tc(categoria(x.categoria)?.nome) ?? ''} ${x.observacao ?? ''}`).includes(termo)),
    );
    if (ordem) {
      const dir = ordem.direction === 'asc' ? 1 : -1;
      const chave = (x: Lancamento) => (ordem.field === 'valor' ? (x.tipo === 'expense' ? -x.value : x.value) : ordem.field === 'descricao' ? normalize(x.descricao) : x.data);
      l = [...l].sort((a, b) => (chave(a) > chave(b) ? 1 : chave(a) < chave(b) ? -1 : 0) * dir);
    }
    return l;
  }, [doPeriodo, f, ordem]);

  const soma = totais(filtrados);
  const pendentes = filtrados.filter((x) => !x.pago).length;
  const nestaPagina = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const selecionadosL = filtrados.filter((x) => selecionados.includes(x.id));
  const filtrando = JSON.stringify(f) !== JSON.stringify(VAZIO);

  const contas = contasDo(espaco);
  const categorias = categoriasDo(espaco, f.tipo === 'income' || f.tipo === 'expense' ? f.tipo : undefined);

  const pagarSelecionados = () => {
    const ids = selecionadosL.filter((x) => !x.pago).map((x) => x.id);
    acoes.marcarPago(ids);
    toast.success(`${ids.length} ${ids.length === 1 ? tc('lançamento baixado') : tc('lançamentos baixados')}`);
    setSelecionados([]);
  };
  const excluirSelecionados = async () => {
    const n = selecionadosL.length;
    const sim = await confirmar.remove({ title: t('paginas.finLancamentos.textos.excluirNV', { n, v: n === 1 ? 'lançamento' : 'lançamentos' }), message: t('paginas.finLancamentos.textos.elesSaemDosSaldos'), acceptLabel: tc('Excluir') });
    if (!sim) return;
    acoes.excluir(selecionadosL.map((x) => x.id));
    toast.success(`${n} ${n === 1 ? tc('lançamento excluído') : tc('lançamentos excluídos')}`);
    setSelecionados([]);
  };

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={t('paginas.finLancamentos.titulo')} icone="list" />

      <div className="fin-resumo" aria-label={t('paginas.finLancamentos.textos.resumoDeValor', { valor: periodLabel(periodo, { language: idioma }) })}>
        <div>{rico(t('paginas.finLancamentos.textos.receitas'))}<Money value={soma.receitas} type="income" size="large" />
        </div>
        <div>{rico(t('paginas.finLancamentos.textos.despesas'))}<Money value={soma.despesas} type="expense" size="large" />
        </div>
        <div>{rico(t('paginas.finLancamentos.textos.resultado'))}<Money value={soma.saldo} colorize sign size="large" />
        </div>
        <div>{rico(t('paginas.finLancamentos.textos.pendentes'))}<strong className="fin-resumo-n">{pendentes}</strong>
        </div>
      </div>

      <div className="fin-filtros">
        <PillFilter<FiltroTipo>
          label={t('paginas.finLancamentos.textos.tipo')}
          value={f.tipo}
          onChange={(tipo) => mudar({ tipo, categoria: null })}
          options={[
            { value: 'all', label: t('paginas.finLancamentos.textos.todos') },
            { value: 'income', label: t('paginas.finLancamentos.textos.receitas2') },
            { value: 'expense', label: t('paginas.finLancamentos.textos.despesas2') },
            { value: 'transferencia', label: t('paginas.finLancamentos.textos.transferencias') },
          ]}
        />
        <div className="fin-filtros-campos">
          <TextField icon="search" aria-label={t('paginas.finLancamentos.textos.buscarLancamento')} placeholder={t('paginas.finLancamentos.textos.buscarDescricao')} value={f.busca} onChange={(busca) => mudar({ busca })} />
          <SelectField aria-label={t('paginas.finLancamentos.textos.conta')} placeholder={t('paginas.finLancamentos.textos.todasAsContas')} clearButton options={contas.map((c) => ({ value: c.id, label: tc(c.nome) }))} value={f.conta} onChange={(v) => mudar({ conta: v })} />
          {f.tipo !== 'transferencia' && (
            <SelectField aria-label={t('paginas.finLancamentos.textos.categoria')} placeholder={t('paginas.finLancamentos.textos.todasAsCategorias')} clearButton withSearch options={categorias.map((c) => ({ value: c.id, label: tc(c.nome) }))} value={f.categoria} onChange={(v) => mudar({ categoria: v })} />
          )}
          <SelectField<FiltroSituacao>
            aria-label={t('paginas.finLancamentos.textos.situacao')}
            placeholder={t('paginas.finLancamentos.textos.qualquerSituacao')}
            clearButton
            options={[
              { value: 'pagos', label: t('paginas.finLancamentos.textos.pagosERecebidos') },
              { value: 'pendentes', label: t('paginas.finLancamentos.textos.pendentes2') },
              { value: 'atrasados', label: t('paginas.finLancamentos.textos.atrasados') },
            ]}
            value={f.situacao}
            onChange={(v) => mudar({ situacao: v })}
          />
          {empresa && (
            <>
              <SelectField aria-label={t('paginas.finLancamentos.textos.centroDeCusto')} placeholder={t('paginas.finLancamentos.textos.todosOsCentros')} clearButton options={CENTROS_CUSTO.map((c) => ({ value: c.id, label: tc(c.nome) }))} value={f.centro} onChange={(v) => mudar({ centro: v })} />
              <SelectField aria-label={t('paginas.finLancamentos.textos.clienteOuFornecedor')} placeholder={t('paginas.finLancamentos.textos.clientesEFornecedores')} clearButton withSearch options={CONTATOS.map((c) => ({ value: c.id, label: tc(c.nome) }))} value={f.contato} onChange={(v) => mudar({ contato: v })} />
            </>
          )}
          {filtrando && <Button label={t('paginas.finLancamentos.textos.limpar')} icon="funnel-x" appearance="text" severity="secondary" onClick={() => mudar(VAZIO)} />}
        </div>
      </div>

      {selecionadosL.length > 0 && (
        <div className="fin-selecao" role="region" aria-label={t('paginas.finLancamentos.textos.acoesDosSelecionados')}>
          <span>
            <strong>{selecionadosL.length}</strong>{t('paginas.finLancamentos.textos.selecionados')}<Money value={totais(selecionadosL).saldo} colorize sign strong />
          </span>
          <Button label={t('paginas.finLancamentos.textos.marcarComoPago')} icon="check" severity="success" size="small" disabled={selecionadosL.every((x) => x.pago)} onClick={pagarSelecionados} />
          <Button label={t('paginas.finLancamentos.textos.excluir')} icon="trash-2" severity="danger" appearance="outline" size="small" onClick={excluirSelecionados} />
          <Button label={t('paginas.finLancamentos.textos.desmarcar')} appearance="text" severity="secondary" size="small" onClick={() => setSelecionados([])} />
        </div>
      )}

      <Table<Lancamento>
        label={t('paginas.finLancamentos.textos.lancamentosDeValor', { valor: periodLabel(periodo, { language: idioma }) })}
        className="fin-tabela"
        rows={nestaPagina}
        selection="multiple"
        selected={selecionados}
        onSelectionChange={setSelecionados}
        onRowClick={abrir}
        sort={ordem}
        onSort={(campo) => setOrdem((o) => (o?.field === campo ? { field: campo, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field: campo, direction: campo === 'descricao' ? 'asc' : 'desc' }))}
        columns={[
          { field: 'data', label: t('paginas.finLancamentos.textos.data'), sortable: true, width: '7rem', format: (v) => dataBr(v as string) },
          {
            field: 'descricao',
            label: t('paginas.finLancamentos.textos.descricao'),
            sortable: true,
            render: (l) => {
              const cat = categoria(l.categoria);
              const contato = CONTATOS.find((c) => c.id === l.contato);
              return (
                <span className="fin-cel-desc">
                  <IconeCategoria categoria={cat} transferencia={l.tipo === 'transferencia'} />
                  <span>
                    <strong>{tc(l.descricao)}</strong>
                    <small>
                      {l.tipo === 'transferencia' ? `${tc(conta(l.conta)?.nome)} → ${tc(conta(l.contaDestino)?.nome)}` : tc(cat?.nome)}
                      {contato && ` · ${tc(contato.nome)}`}
                      {l.parcela && (
                        <Badge color="neutral" appearance="soft">
                          {l.parcela.numero}/{l.parcela.total}
                        </Badge>
                      )}
                      {l.recorrente && <Icon icon="repeat" className="fin-recorrente" />}
                    </small>
                  </span>
                </span>
              );
            },
          },
          { field: 'conta', label: t('paginas.finLancamentos.textos.conta'), format: (_v, l) => (l.tipo === 'transferencia' ? '—' : tc(conta(l.conta)?.nome)) },
          {
            field: 'pago',
            label: t('paginas.finLancamentos.textos.situacao'),
            render: (l) => {
              const s = SITUACOES[situacao(l)];
              return <Status label={tc(s.rotulo)} severity={s.severidade} icon={s.icone} />;
            },
          },
          { field: 'valor', label: t('paginas.finLancamentos.textos.valor'), sortable: true, align: 'right', render: (l) => <Money value={l.value} type={l.tipo === 'transferencia' ? 'neutral' : l.tipo} strong /> },
        ]}
        actions={(l) =>
          !l.pago ? (
            <RowAction
              icon="check"
              label={l.tipo === 'income' ? t('paginas.finLancamentos.textos.marcarComoRecebido') : t('paginas.finLancamentos.textos.marcarComoPago')}
              severity="primary"
              onClick={(e) => {
                e.stopPropagation();
                acoes.marcarPago([l.id]);
                toast.success(l.tipo === 'income' ? t('paginas.finLancamentos.textos.recebimentoRegistrado') : t('paginas.finLancamentos.textos.pagamentoRegistrado'), `${tc(l.descricao)} · ${formatCurrency(l.value, { language: idioma })}`);
              }}
            />
          ) : (
            <RowAction
              icon="pencil"
              label={t('paginas.finLancamentos.textos.editar')}
              severity="primary"
              onClick={(e) => {
                e.stopPropagation();
                abrir(l);
              }}
            />
          )
        }
        emptyTitle={filtrando ? t('paginas.finLancamentos.textos.nadaComEssesFiltros') : t('paginas.finLancamentos.textos.nenhumLancamentoNoPeriodo')}
        emptyDescription={filtrando ? t('paginas.finLancamentos.textos.mudeOsFiltrosOu') : t('paginas.finLancamentos.textos.registreUmaReceitaOu')}
        emptyIcon="receipt"
        emptyActions={filtrando ? <Button label={t('paginas.finLancamentos.textos.limparFiltros')} severity="secondary" onClick={() => mudar(VAZIO)} /> : <Button label={t('paginas.finLancamentos.textos.novaDespesa')} icon="plus" onClick={() => abrir('expense')} />}
        pagination={filtrados.length > POR_PAGINA ? { total: filtrados.length, page: pagina, size: POR_PAGINA, onPageChange: setPagina } : undefined}
      />
    </div>
  );
}
