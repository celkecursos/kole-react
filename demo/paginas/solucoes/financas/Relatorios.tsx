import { useState, type ReactNode } from 'react';
import { Button, Card, BarChart, Icon, isoDate, formatCurrency, formatPercent, monthsInPeriod, toDate, sumCurrency, useToast } from '../../../../src';
import type { GrupoDre, Lancamento } from './dados';
import { CabecalhoFinancas, useMoeda } from './comum';
import { categoriasDo, doEspaco, noIntervalo, useFinancas } from './estado';
import { useT } from '../../../i18n/useT';
import { dataNoIdioma } from '../../../i18n/formatos';

const MES = dataNoIdioma({ month: 'short', year: '2-digit' });

interface Linha {
  id: string;
  rotulo: string;
  /** One value per month (the total is the sum). */
  valores: number[];
  tipo: 'grupo' | 'item' | 'subtotal' | 'total' | 'percentual';
  /** Sign shown before the name: (−) deduction, (=) subtotal. */
  sinal?: string;
  filhos?: Linha[];
}

const soma = (linhas: Linha[], n: number) => Array.from({ length: n }, (_, i) => sumCurrency(linhas.map((l) => l.valores[i])));
const menos = (a: number[], b: number[]) => a.map((v, i) => sumCurrency([v, -b[i]]));

/** The columns: the period's months, or the 6 ending in it when the period is a single month. */
function mesesDoRelatorio(p: { type: string; from: string; until: string }) {
  const lista = monthsInPeriod({ type: 'custom', from: p.from, until: p.until });
  if (lista.length > 1) return lista;
  const d = toDate(p.from);
  return Array.from({ length: 6 }, (_, i) => isoDate(new Date(d.getFullYear(), d.getMonth() - 5 + i, 1)));
}

export function Relatorios() {
  const { t, idioma, tc } = useT();
  const { espaco, periodo, lancamentos } = useFinancas();
  const moeda = useMoeda();
  const toast = useToast();
  const empresa = espaco === 'empresa';
  const [abertos, setAbertos] = useState<ReadonlySet<string>>(new Set());
  const meses = mesesDoRelatorio(periodo);
  const n = meses.length;
  const intervalos = meses.map((m) => {
    const d = toDate(m);
    return { from: m, until: isoDate(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
  });
  const todos = doEspaco(lancamentos, espaco);
  // accrual basis: the transaction date counts, paid or not
  const porMes = intervalos.map((i) => noIntervalo(todos, i));

  const itens = (filtro: (cat: { id: string; tipo: string; dre?: GrupoDre }) => boolean, tipo: 'income' | 'expense'): Linha[] =>
    categoriasDo(espaco, tipo)
      .filter(filtro)
      .map((c) => ({
        id: c.id,
        rotulo: tc(c.nome),
        tipo: 'item' as const,
        valores: porMes.map((ls) => sumCurrency(ls.filter((l: Lancamento) => l.categoria === c.id).map((l) => l.value))),
      }));
  const grupo = (id: string, rotulo: string, filhos: Linha[], sinal?: string): Linha => ({ id, rotulo, sinal, tipo: 'grupo', filhos, valores: soma(filhos, n) });

  let linhas: Linha[];
  if (empresa) {
    const receita = grupo('receita', tc('Receita bruta'), itens((c) => c.dre === 'income', 'income'));
    const deducoes = grupo('deducoes', tc('Deduções e impostos'), itens((c) => c.dre === 'deducao', 'expense'), '(−)');
    const liquida: Linha = { id: 'liquida', rotulo: t('paginas.finRelatorios.textos.receitaLiquida'), sinal: '(=)', tipo: 'subtotal', valores: menos(receita.valores, deducoes.valores) };
    const custos = grupo('custos', tc('Custos dos serviços e produtos'), itens((c) => c.dre === 'custo', 'expense'), '(−)');
    const bruto: Linha = { id: 'bruto', rotulo: t('paginas.finRelatorios.textos.lucroBruto'), sinal: '(=)', tipo: 'subtotal', valores: menos(liquida.valores, custos.valores) };
    const despesas = grupo('despesas', tc('Despesas operacionais'), itens((c) => c.dre === 'expense', 'expense'), '(−)');
    const operacional: Linha = { id: 'operacional', rotulo: t('paginas.finRelatorios.textos.resultadoOperacional'), sinal: '(=)', tipo: 'subtotal', valores: menos(bruto.valores, despesas.valores) };
    const recFin = itens((c) => c.dre === 'financeiro', 'income');
    const despFin = itens((c) => c.dre === 'financeiro', 'expense').map((l) => ({ ...l, valores: l.valores.map((v) => -v) }));
    const financeiro = grupo('financeiro', tc('Resultado financeiro'), [...recFin, ...despFin], '(±)');
    const liquido: Linha = { id: 'liquido', rotulo: t('paginas.finRelatorios.textos.resultadoLiquido'), sinal: '(=)', tipo: 'total', valores: soma([operacional, financeiro], n) };
    const margem: Linha = { id: 'margem', rotulo: t('paginas.finRelatorios.textos.margemLiquida'), tipo: 'percentual', valores: liquido.valores.map((v, i) => (receita.valores[i] ? (v / receita.valores[i]) * 100 : 0)) };
    linhas = [receita, deducoes, liquida, custos, bruto, despesas, operacional, financeiro, liquido, margem];
  } else {
    const receitas = grupo('receitas', tc('Receitas'), itens(() => true, 'income'));
    const despesas = grupo('despesas', tc('Despesas'), itens(() => true, 'expense'), '(−)');
    const resultado: Linha = { id: 'resultado', rotulo: t('paginas.finRelatorios.textos.sobrouNoMes'), sinal: '(=)', tipo: 'total', valores: menos(receitas.valores, despesas.valores) };
    const taxa: Linha = { id: 'taxa', rotulo: t('paginas.finRelatorios.textos.taxaDePoupanca'), tipo: 'percentual', valores: resultado.valores.map((v, i) => (receitas.valores[i] ? (v / receitas.valores[i]) * 100 : 0)) };
    linhas = [receitas, despesas, resultado, taxa];
  }
  const base = linhas[0];
  const totalBase = sumCurrency(base.valores);
  const final = linhas.find((l) => l.tipo === 'total')!;
  const total = (l: Linha) => (l.tipo === 'percentual' ? (totalBase ? (sumCurrency(final.valores) / totalBase) * 100 : 0) : sumCurrency(l.valores));

  const alternar = (id: string) =>
    setAbertos((a) => {
      const x = new Set(a);
      if (x.has(id)) x.delete(id);
      else x.add(id);
      return x;
    });
  const todasAbertas = linhas.filter((l) => l.filhos).every((l) => abertos.has(l.id));

  const celula = (l: Linha, v: number) => (l.tipo === 'percentual' ? formatPercent(v, { language: idioma }) : moeda(v, { cents: false }));

  const exportar = () => {
    const nomes = meses.map((m) => MES.format(toDate(m)));
    const csv = (v: number, l: Linha) => (l.tipo === 'percentual' ? formatPercent(v, { language: idioma }) : formatCurrency(v, { noSymbol: true , language: idioma }));
    const planas = linhas.flatMap((l) => [l, ...(l.filhos ?? [])]);
    const conteudo = [
      [tc('Linha'), ...nomes, tc('Total')].join(';'),
      ...planas.map((l) => [`${l.tipo === 'item' ? '   ' : ''}${l.sinal ? `${l.sinal} ` : ''}${tc(l.rotulo)}`, ...l.valores.map((v) => csv(v, l)), csv(total(l), l)].map((c) => `"${c}"`).join(';')),
    ].join('\r\n');
    // BOM: Excel opens the accents correctly
    const url = URL.createObjectURL(new Blob(['﻿', conteudo], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${empresa ? 'dre' : 'resumo-por-categoria'}-${meses[0].slice(0, 7)}-a-${meses[n - 1].slice(0, 7)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('paginas.finRelatorios.textos.planilhaGerada'), a.download);
  };

  const linhaTabela = (l: Linha, filho = false): ReactNode => {
    const aberto = abertos.has(l.id);
    const t = total(l);
    return (
      <tr key={l.id} className={`fin-dre-${l.tipo}${filho ? ' fin-dre-filho' : ''}`}>
        <th scope="row">
          {l.filhos ? (
            <button type="button" className="fin-dre-abrir" aria-expanded={aberto} onClick={() => alternar(l.id)}>
              <Icon icon={aberto ? 'chevron-down' : 'chevron-right'} />
              {l.sinal && <span className="fin-dre-sinal">{l.sinal}</span>}
              {tc(l.rotulo)}
            </button>
          ) : (
            <span className="fin-dre-nome">
              {l.sinal && <span className="fin-dre-sinal">{l.sinal}</span>}
              {tc(l.rotulo)}
            </span>
          )}
        </th>
        {l.valores.map((v, i) => (
          <td key={i} className={v < 0 && l.tipo !== 'item' ? 'is-neg' : undefined}>
            {celula(l, v)}
          </td>
        ))}
        <td className={`fin-dre-total${t < 0 && l.tipo !== 'item' ? ' is-neg' : ''}`}>{celula(l, t)}</td>
        <td className="fin-dre-av">{l.tipo === 'percentual' || !totalBase ? '' : formatPercent((t / totalBase) * 100, { language: idioma })}</td>
      </tr>
    );
  };

  return (
    <div className="demo-pilha">
      <CabecalhoFinancas titulo={empresa ? t('paginas.finRelatorios.textos.dre') : t('paginas.finRelatorios.titulo')} icone="file-spreadsheet" acoes={<Button label={t('paginas.finRelatorios.textos.exportarCsv')} icon="download" appearance="outline" severity="secondary" onClick={exportar} />}>
        {empresa
          ? tc('Demonstração do resultado pelo regime de competência: cada lançamento conta no mês da sua data, pago ou não. Transferências entre contas ficam de fora.')
          : tc('Receitas e despesas de cada categoria, mês a mês. Transferências entre as suas contas ficam de fora.')}
      </CabecalhoFinancas>

      <Card noBodyPadding>
        <div className="fin-dre-barra">
          <strong>{empresa ? tc('Demonstração do resultado') : tc('Resumo por categoria')}</strong>
          <Button
            label={todasAbertas ? t('paginas.finRelatorios.textos.recolherTudo') : t('paginas.finRelatorios.textos.abrirTudo')}
            icon={todasAbertas ? 'chevrons-left' : 'chevrons-right'}
            appearance="text"
            severity="secondary"
            size="small"
            onClick={() => setAbertos(todasAbertas ? new Set() : new Set(linhas.filter((l) => l.filhos).map((l) => l.id)))}
          />
        </div>
        <div className="fin-dre-rolagem" tabIndex={0} role="region" aria-label={t('paginas.finRelatorios.textos.tabelaDoRelatorioRole')}>
          <table className="fin-dre">
            <thead>
              <tr>
                <th scope="col">{empresa ? tc('Conta') : tc('Categoria')}</th>
                {meses.map((m) => (
                  <th key={m} scope="col">
                    {MES.format(toDate(m))}
                  </th>
                ))}
                <th scope="col">{t('paginas.finRelatorios.textos.total')}</th>
                <th scope="col" title={t('paginas.finRelatorios.textos.analiseVerticalParticipacaoSobre')}>{t('paginas.finRelatorios.textos.av')}</th>
              </tr>
            </thead>
            <tbody>{linhas.map((l) => [linhaTabela(l), ...(abertos.has(l.id) ? (l.filhos ?? []).map((f) => linhaTabela(f, true)) : [])])}</tbody>
          </table>
        </div>
      </Card>

      <Card>
        <BarChart
          title={empresa ? t('paginas.finRelatorios.textos.resultadoLiquidoPorMes') : t('paginas.finRelatorios.textos.quantoSobrouEmCada')}
          data={meses.map((m, i) => ({ mes: m.slice(0, 7), resultado: final.valores[i] }))}
          xAxis={{ key: 'mes', type: 'date', label: t('paginas.finRelatorios.textos.mes') }}
          yAxis={{ format: (v) => moeda(v, { compact: true }) }}
          series={[{ key: 'resultado', label: tc(final.rotulo) }]}
          diverging
          labelsOnBars
          height={240}
        />
      </Card>
    </div>
  );
}
