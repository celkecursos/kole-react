import { createContext, useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { Car, Gamepad2, GraduationCap, HeartPulse, Megaphone, Plane, Shirt, ShoppingBasket, Utensils, Zap } from 'lucide-react';
import {
  Button,
  HideAmountsButton,
  PageHeader,
  DateField,
  CheckboxField,
  CurrencyField,
  SelectField,
  TextareaField,
  TextField,
  Dialog,
  ChoiceGroup,
  Icon,
  DropdownMenu,
  PeriodNavigator,
  ContextSwitcher,
  isoDate,
  splitInstallments,
  formatCurrency,
  toDate,
  registerIcons,
  useConfirm,
  useToast,
  useLanguage,
  useHiddenAmounts,
  type CurrencyOptions,
} from '../../../../src';
import { CENTROS_CUSTO, CONTATOS, ESPACOS, dia, novoId, type Categoria, type Conta, type Espaco, type Lancamento, type TipoConta, type TipoLancamento } from './dados';
import { acoes, categoriasDo, contasDo, useFinancas } from './estado';
import { useT, type TradutorDemo } from '../../../i18n/useT';
import { dataNoIdioma, localeAtivo } from '../../../i18n/formatos';

// category icons: the app registers the ones the library doesn't ship
registerIcons({
  car: Car,
  'gamepad-2': Gamepad2,
  'graduation-cap': GraduationCap,
  'heart-pulse': HeartPulse,
  megaphone: Megaphone,
  plane: Plane,
  shirt: Shirt,
  'shopping-basket': ShoppingBasket,
  utensils: Utensils,
  zap: Zap,
});

export const DATA = dataNoIdioma({ day: '2-digit', month: '2-digit', year: 'numeric' });
export const DIA_SEMANA = dataNoIdioma({ weekday: 'long', day: 'numeric', month: 'long' });
export const dataBr = (iso: string) => DATA.format(toDate(iso));

/** `formatCurrency` that respects "hide amounts" (for texts outside `Money`: stats, axes). */
export function useMoeda() {
  const { hidden: ocultos } = useHiddenAmounts();
  const idioma = useLanguage();
  return (v: number, opcoes?: CurrencyOptions) => (ocultos ? 'R$ ••••' : formatCurrency(v, { language: idioma, ...opcoes }));
}

const ICONE_CONTA: Record<TipoConta, string> = { corrente: 'landmark', poupanca: 'piggy-bank', investimento: 'trending-up', carteira: 'wallet', card: 'credit-card' };
export const TIPO_CONTA: Record<TipoConta, string> = { corrente: 'Conta corrente', poupanca: 'Poupança', investimento: 'Investimento', carteira: 'Dinheiro', card: 'Cartão de crédito' };

export function IconeConta({ conta }: { conta: Conta }) {
  return (
    <span className="fin-ic" style={{ '--fin-cor': conta.cor } as CSSProperties} aria-hidden="true">
      <Icon icon={ICONE_CONTA[conta.tipo]} />
    </span>
  );
}

/** Colored square with the category's (or transfer's) icon. */
export function IconeCategoria({ categoria, transferencia, tamanho }: { categoria?: Categoria; transferencia?: boolean; tamanho?: 'small' }) {
  const cor = transferencia ? 'var(--t3)' : categoria?.cor ?? 'var(--t4)';
  return (
    <span className={`fin-ic${tamanho === 'small' ? ' fin-ic--p' : ''}`} style={{ '--fin-cor': cor } as CSSProperties} aria-hidden="true">
      <Icon icon={transferencia ? 'arrow-left-right' : categoria?.icone ?? 'circle'} />
    </span>
  );
}

/** The Personal × Company switcher, at the top of `AppShell`. */
export function SeletorEspaco({ aoMudar }: { aoMudar?: (espaco: Espaco) => void }) {
  const { t } = useT();
  const { espaco } = useFinancas();
  const toast = useToast();
  return (
    <ContextSwitcher
      options={ESPACOS.map((e) => ({ ...e }))}
      value={espaco}
      onChange={(id) => {
        acoes.trocarEspaco(id as Espaco);
        aoMudar?.(id as Espaco);
      }}
      actions={[{ id: 'novo', label: t('paginas.financas.textos.adicionarEmpresa'), icon: 'plus' }]}
      onActionSelect={() => toast.info(t('paginas.financas.textos.adicionarEmpresa'), t('paginas.financas.textos.aquiEntrariaOCadastro'))}
    />
  );
}

// ---------- transaction editor (a single one, opened from any screen) ----------

type AbrirEditor = (inicial: Lancamento | TipoLancamento, extra?: Partial<Lancamento>) => void;
const EditorCtx = createContext<AbrirEditor>(() => {});
export const useEditorLancamento = () => useContext(EditorCtx);

export function ProvedorEditor({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState<{ l: Lancamento; novo: boolean } | null>(null);
  const { espaco } = useFinancas();
  const abrir: AbrirEditor = (inicial, extra) => {
    if (typeof inicial === 'string') {
      const contas = contasDo(espaco).filter((c) => c.tipo !== 'card');
      setAberto({
        novo: true,
        l: { id: novoId(), espaco, tipo: inicial, descricao: '', value: 0, data: dia(0), pago: inicial !== 'income', conta: contas[0].id, ...extra },
      });
    } else setAberto({ l: inicial, novo: false });
  };
  return (
    <EditorCtx.Provider value={abrir}>
      {children}
      {aberto && <DialogoLancamento key={aberto.l.id} inicial={aberto.l} novo={aberto.novo} aoFechar={() => setAberto(null)} />}
    </EditorCtx.Provider>
  );
}

const TIPOS = (t: TradutorDemo['t']): { value: TipoLancamento; label: string }[] => ([
  { value: 'expense', label: t('paginas.financas.textos.despesa') },
  { value: 'income', label: t('paginas.financas.textos.receita') },
  { value: 'transferencia', label: t('paginas.financas.textos.transferencia') },
]);

type Repetir = 'nao' | 'parcelado' | 'fixed';

function DialogoLancamento({ inicial, novo, aoFechar }: { inicial: Lancamento; novo: boolean; aoFechar: () => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [l, setL] = useState(inicial);
  const [repetir, setRepetir] = useState<Repetir>('nao');
  const [vezes, setVezes] = useState('2');
  const [tentou, setTentou] = useState(false);
  const mudar = (p: Partial<Lancamento>) => setL((x) => ({ ...x, ...p }));

  const contas = contasDo(l.espaco);
  const categorias = l.tipo === 'transferencia' ? [] : categoriasDo(l.espaco, l.tipo);
  const contatos = CONTATOS.filter((c) => (l.tipo === 'income' ? c.tipo === 'cliente' : c.tipo === 'fornecedor'));
  const n = Math.max(2, Math.min(60, Number(vezes) || 0));

  const erros = {
    descricao: !l.descricao.trim() ? t('paginas.financas.textos.informeADescricao') : undefined,
    value: !(l.value > 0) ? tc('Informe o valor') : undefined,
    data: !l.data ? tc('Informe a data') : undefined,
    categoria: l.tipo !== 'transferencia' && !l.categoria ? tc('Escolha a categoria') : undefined,
    contaDestino: l.tipo === 'transferencia' && (!l.contaDestino || l.contaDestino === l.conta) ? tc('Escolha outra conta') : undefined,
    vezes: repetir !== 'nao' && (Number(vezes) < 2 || Number(vezes) > 60) ? tc('De 2 a 60') : undefined,
  };
  const ok = Object.values(erros).every((e) => !e);
  const mostrar = (e?: string) => (tentou ? e : undefined);

  const salvar = () => {
    setTentou(true);
    if (!ok) return;
    const base: Lancamento = {
      ...l,
      descricao: l.descricao.trim(),
      categoria: l.tipo === 'transferencia' ? undefined : l.categoria,
      contaDestino: l.tipo === 'transferencia' ? l.contaDestino : undefined,
      contato: l.tipo === 'transferencia' || l.espaco === 'pessoal' ? undefined : l.contato,
      centroCusto: l.espaco === 'pessoal' ? undefined : l.centroCusto,
    };
    let lista = [base];
    if (novo && repetir !== 'nao') {
      const valores = repetir === 'parcelado' ? splitInstallments(l.value, n) : Array(n).fill(l.value);
      const d0 = toDate(l.data);
      lista = valores.map((value, i) => ({
        ...base,
        id: i === 0 ? base.id : novoId(),
        value,
        data: isoDate(new Date(d0.getFullYear(), d0.getMonth() + i, Math.min(d0.getDate(), new Date(d0.getFullYear(), d0.getMonth() + i + 1, 0).getDate()))),
        // only the first one can already be paid
        pago: i === 0 ? base.pago : false,
        parcela: repetir === 'parcelado' ? { numero: i + 1, total: n } : undefined,
        recorrente: repetir === 'fixed' || undefined,
      }));
    }
    acoes.salvar(lista);
    toast.success(novo ? (lista.length > 1 ? t('paginas.financas.textos.nLancamentosCriados', { n: lista.length }) : t('paginas.financas.textos.lancamentoCriado')) : t('paginas.financas.textos.lancamentoSalvo'), tc(base.descricao));
    aoFechar();
  };

  const excluir = async () => {
    const sim = await confirmar.remove({ title: t('paginas.financas.textos.excluirLancamento'), message: t('paginas.financas.textos.descricaoSaiDosSaldos', { descricao: l.descricao }), acceptLabel: tc('Excluir') });
    if (!sim) return;
    acoes.excluir([l.id]);
    toast.success(t('paginas.financas.textos.lancamentoExcluido'), tc(l.descricao));
    aoFechar();
  };

  const rotuloPago = l.tipo === 'income' ? tc('Já recebi') : l.tipo === 'transferencia' ? tc('Já transferi') : tc('Já paguei');

  return (
    <Dialog
      open
      onClose={aoFechar}
      title={novo ? t('paginas.financas.textos.novoLancamento') : t('paginas.financas.textos.editarLancamento')}
      subtitle={tc(ESPACOS.find((e) => e.id === l.espaco)?.name)}
      icon={l.tipo === 'transferencia' ? 'arrow-left-right' : l.tipo === 'income' ? 'trending-up' : 'trending-down'}
      size="medium"
      fullScreenBelow="sm"
      footer={
        <>
          {!novo && <Button label={t('paginas.financas.textos.excluir')} icon="trash-2" severity="danger" appearance="text" onClick={excluir} className="fin-dlg-excluir" />}
          <Button label={t('paginas.financas.textos.cancelar')} severity="secondary" appearance="outline" onClick={aoFechar} />
          <Button label={t('paginas.financas.textos.salvar')} icon="check" onClick={salvar} />
        </>
      }
    >
      <form
        className="fin-form"
        onSubmit={(e) => {
          e.preventDefault();
          salvar();
        }}
      >
        <ChoiceGroup
          ariaLabel={tc("Tipo")}
          className="fin-form-inteiro"
          options={TIPOS(t)}
          value={l.tipo}
          onChange={(tipo) => mudar({ tipo, categoria: undefined, contato: undefined, pago: tipo !== 'income' ? l.pago : false })}
          disabled={!novo && !!l.parcela}
        />
        <TextField className="fin-form-inteiro" label={t('paginas.financas.textos.descricao')} required value={l.descricao} onChange={(descricao) => mudar({ descricao })} error={mostrar(erros.descricao)} autoFocus={novo} />
        <CurrencyField label={repetir === 'parcelado' ? t('paginas.financas.textos.valorTotal') : t('paginas.financas.textos.valor')} required value={l.value || null} onChange={(v) => mudar({ value: v ?? 0 })} error={mostrar(erros.value)} />
        <DateField label={l.pago ? t('paginas.financas.textos.data') : t('paginas.financas.textos.vencimento')} required value={l.data} onChange={(data) => mudar({ data })} error={mostrar(erros.data)} />
        <SelectField
          label={l.tipo === 'transferencia' ? t('paginas.financas.textos.de') : l.tipo === 'income' ? t('paginas.financas.textos.recebeNaConta') : t('paginas.financas.textos.pagaCom')}
          required
          options={contas.filter((c) => l.tipo === 'expense' || c.tipo !== 'card').map((c) => ({ value: c.id, label: `${tc(c.nome)} · ${tc(c.instituicao)}` }))}
          value={l.conta}
          onChange={(conta) => conta && mudar({ conta })}
        />
        {l.tipo === 'transferencia' ? (
          <SelectField
            label={t('paginas.financas.textos.para')}
            required
            options={contas.filter((c) => c.id !== l.conta).map((c) => ({ value: c.id, label: `${tc(c.nome)} · ${tc(c.instituicao)}` }))}
            value={l.contaDestino ?? null}
            onChange={(contaDestino) => mudar({ contaDestino: contaDestino ?? undefined })}
            error={mostrar(erros.contaDestino)}
          />
        ) : (
          <SelectField
            label={t('paginas.financas.textos.categoria')}
            required
            withSearch
            options={categorias.map((c) => ({ value: c.id, label: tc(c.nome) }))}
            value={l.categoria ?? null}
            onChange={(categoria) => mudar({ categoria: categoria ?? undefined })}
            error={mostrar(erros.categoria)}
          />
        )}
        {l.espaco === 'empresa' && l.tipo !== 'transferencia' && (
          <>
            <SelectField
              label={l.tipo === 'income' ? t('paginas.financas.textos.cliente') : t('paginas.financas.textos.fornecedor')}
              placeholder={t('paginas.financas.textos.nenhum')}
              clearButton
              withSearch
              options={contatos.map((c) => ({ value: c.id, label: tc(c.nome) }))}
              value={l.contato ?? null}
              onChange={(contato) => mudar({ contato: contato ?? undefined })}
            />
            <SelectField
              label={t('paginas.financas.textos.centroDeCusto')}
              placeholder={t('paginas.financas.textos.nenhum')}
              clearButton
              options={CENTROS_CUSTO.map((c) => ({ value: c.id, label: tc(c.nome) }))}
              value={l.centroCusto ?? null}
              onChange={(centroCusto) => mudar({ centroCusto: centroCusto ?? undefined })}
            />
          </>
        )}
        {novo && (
          <>
            <ChoiceGroup
              label={t('paginas.financas.textos.repetir')}
              options={[
                { value: 'nao', label: t('paginas.financas.textos.nao') },
                { value: 'parcelado', label: t('paginas.financas.textos.parcelado') },
                { value: 'fixo', label: t('paginas.financas.textos.todoMes') },
              ]}
              value={repetir}
              onChange={(v) => setRepetir(v as Repetir)}
            />
            {repetir !== 'nao' ? (
              <TextField
                label={repetir === 'parcelado' ? t('paginas.financas.textos.parcelas') : t('paginas.financas.textos.porQuantosMeses')}
                type="number"
                min={2}
                max={60}
                value={vezes}
                onChange={setVezes}
                error={mostrar(erros.vezes)}
                tooltip={repetir === 'parcelado' && l.value > 0 && !erros.vezes ? t('paginas.financas.textos.nDeValor', { n, valor: splitInstallments(l.value, n).at(-1)!.toLocaleString(localeAtivo(), { style: 'currency', currency: 'BRL' }) }) : undefined}
              />
            ) : (
              <span />
            )}
          </>
        )}
        {!novo && l.parcela && (
          <p className="fin-form-inteiro fin-form-nota">
            <Icon icon="info" />{t('paginas.financas.textos.parcelaNumeroDeTotal', { numero: l.parcela.numero, total: l.parcela.total })}</p>
        )}
        <CheckboxField className="fin-form-inteiro" appearance="switch" label={rotuloPago} value={l.pago} onChange={(pago) => mudar({ pago })} />
        <TextareaField className="fin-form-inteiro" label={t('paginas.financas.textos.observacao')} rows={2} maxLength={300} value={l.observacao ?? ''} onChange={(observacao) => mudar({ observacao: observacao || undefined })} />
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

// ---------- shared header ----------

export function BotaoNovoLancamento({ tamanho }: { tamanho?: 'small' }) {
  const { t } = useT();
  const abrir = useEditorLancamento();
  return (
    <DropdownMenu
      label={t('paginas.financas.textos.novoLancamento')}
      icon="plus"
      split
      size={tamanho}
      align="end"
      onMainClick={() => abrir('expense')}
      items={[
        { id: 'despesa', label: t('paginas.financas.textos.despesa'), icon: 'trending-down' },
        { id: 'receita', label: t('paginas.financas.textos.receita'), icon: 'trending-up' },
        { id: 'transferencia', label: t('paginas.financas.textos.transferencia'), icon: 'arrow-left-right' },
      ]}
      onSelect={(id) => abrir(id as TipoLancamento)}
    />
  );
}

export function CabecalhoFinancas({ titulo, icone, semPeriodo, acoes: extras, children }: { titulo: string; icone: string; semPeriodo?: boolean; acoes?: ReactNode; children?: ReactNode }) {
  const { periodo } = useFinancas();
  return (
    <PageHeader
      title={titulo}
      icon={icone}
      breadcrumb
      actions={
        <>
          {!semPeriodo && <PeriodNavigator value={periodo} onChange={acoes.mudarPeriodo} />}
          <HideAmountsButton />
          {extras ?? <BotaoNovoLancamento />}
        </>
      }
    >
      {children}
    </PageHeader>
  );
}
