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
import { COST_CENTERS, CONTACTS, SPACES, day, newId, type Category, type Account, type Space, type Transaction, type AccountType, type TransactionType } from './data';
import { actions, categoriesOf, accountsOf, useFinance } from './state';
import { useT, type DemoTranslator } from '../../../i18n/useT';
import { dateInLanguage, activeLocale } from '../../../i18n/formats';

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

export const DATA = dateInLanguage({ day: '2-digit', month: '2-digit', year: 'numeric' });
export const WEEK_DAY = dateInLanguage({ weekday: 'long', day: 'numeric', month: 'long' });
export const dataBr = (iso: string) => DATA.format(toDate(iso));

/** `formatCurrency` that respects "hide amounts" (for texts outside `Money`: stats, axes). */
export function useCurrency() {
  const { hidden } = useHiddenAmounts();
  const language = useLanguage();
  return (v: number, options?: CurrencyOptions) => (hidden ? 'R$ ••••' : formatCurrency(v, { language, ...options }));
}

const ACCOUNT_ICON: Record<AccountType, string> = { checking: 'landmark', savings: 'piggy-bank', investment: 'trending-up', wallet: 'wallet', card: 'credit-card' };
export const ACCOUNT_TYPE: Record<AccountType, string> = { checking: 'Conta corrente', savings: 'Poupança', investment: 'Investimento', wallet: 'Dinheiro', card: 'Cartão de crédito' };

export function AccountIcon({ account }: { account: Account }) {
  return (
    <span className="fin-icon" style={{ '--fin-cor': account.color } as CSSProperties} aria-hidden="true">
      <Icon icon={ACCOUNT_ICON[account.type]} />
    </span>
  );
}

/** Colored square with the category's (or transfer's) icon. */
export function CategoryIcon({ category, transfer, size }: { category?: Category; transfer?: boolean; size?: 'small' }) {
  const color = transfer ? 'var(--t3)' : category?.color ?? 'var(--t4)';
  return (
    <span className={`fin-icon${size === 'small' ? ' fin-icon--p' : ''}`} style={{ '--fin-cor': color } as CSSProperties} aria-hidden="true">
      <Icon icon={transfer ? 'arrow-left-right' : category?.icon ?? 'circle'} />
    </span>
  );
}

/** The Personal × Company switcher, at the top of `AppShell`. */
export function SpaceSwitcher({ onChange }: { onChange?: (space: Space) => void }) {
  const { t } = useT();
  const { space } = useFinance();
  const toast = useToast();
  return (
    <ContextSwitcher
      options={SPACES.map((e) => ({ ...e }))}
      value={space}
      onChange={(id) => {
        actions.swapSpacing(id as Space);
        onChange?.(id as Space);
      }}
      actions={[{ id: 'novo', label: t('pages.finance.texts.addCompany'), icon: 'plus' }]}
      onActionSelect={() => toast.info(t('pages.finance.texts.addCompany'), t('pages.finance.texts.companyCnpjRegistrationWould'))}
    />
  );
}

// ---------- transaction editor (a single one, opened from any screen) ----------

type OpenEditor = (initial: Transaction | TransactionType, extra?: Partial<Transaction>) => void;
const EditorCtx = createContext<OpenEditor>(() => {});
export const useTransactionEditor = () => useContext(EditorCtx);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ l: Transaction; next: boolean } | null>(null);
  const { space } = useFinance();
  const abrir: OpenEditor = (initial, extra) => {
    if (typeof initial === 'string') {
      const accounts = accountsOf(space).filter((c) => c.type !== 'card');
      setOpen({
        next: true,
        l: { id: newId(), space, type: initial, description: '', value: 0, date: day(0), paid: initial !== 'income', account: accounts[0].id, ...extra },
      });
    } else setOpen({ l: initial, next: false });
  };
  return (
    <EditorCtx.Provider value={abrir}>
      {children}
      {open && <TransactionDialog key={open.l.id} initial={open.l} next={open.next} onClose={() => setOpen(null)} />}
    </EditorCtx.Provider>
  );
}

const TYPES = (t: DemoTranslator['t']): { value: TransactionType; label: string }[] => ([
  { value: 'expense', label: t('pages.finance.texts.expense') },
  { value: 'income', label: t('pages.finance.texts.income') },
  { value: 'transfer', label: t('pages.finance.texts.transfer') },
]);

type Repeat = 'none' | 'installments' | 'fixed';

function TransactionDialog({ initial, next, onClose }: { initial: Transaction; next: boolean; onClose: () => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [l, setL] = useState(initial);
  const [repeat, setRepeat] = useState<Repeat>('none');
  const [times, setTimes] = useState('2');
  const [attempted, setAttempted] = useState(false);
  const change = (p: Partial<Transaction>) => setL((x) => ({ ...x, ...p }));

  const accounts = accountsOf(l.space);
  const categories = l.type === 'transfer' ? [] : categoriesOf(l.space, l.type);
  const contacts = CONTACTS.filter((c) => (l.type === 'income' ? c.type === 'cliente' : c.type === 'fornecedor'));
  const n = Math.max(2, Math.min(60, Number(times) || 0));

  const errors = {
    description: !l.description.trim() ? t('pages.finance.texts.enterDescription') : undefined,
    value: !(l.value > 0) ? tc('Informe o valor') : undefined,
    data: !l.date ? tc('Informe a data') : undefined,
    category: l.type !== 'transfer' && !l.category ? tc('Escolha a categoria') : undefined,
    targetAccount: l.type === 'transfer' && (!l.targetAccount || l.targetAccount === l.account) ? tc('Escolha outra conta') : undefined,
    times: repeat !== 'none' && (Number(times) < 2 || Number(times) > 60) ? tc('De 2 a 60') : undefined,
  };
  const ok = Object.values(errors).every((e) => !e);
  const show = (e?: string) => (attempted ? e : undefined);

  const save = () => {
    setAttempted(true);
    if (!ok) return;
    const base: Transaction = {
      ...l,
      description: l.description.trim(),
      category: l.type === 'transfer' ? undefined : l.category,
      targetAccount: l.type === 'transfer' ? l.targetAccount : undefined,
      contact: l.type === 'transfer' || l.space === 'personal' ? undefined : l.contact,
      costCenter: l.space === 'personal' ? undefined : l.costCenter,
    };
    let list = [base];
    if (next && repeat !== 'none') {
      const values = repeat === 'installments' ? splitInstallments(l.value, n) : Array(n).fill(l.value);
      const d0 = toDate(l.date);
      list = values.map((value, i) => ({
        ...base,
        id: i === 0 ? base.id : newId(),
        value,
        data: isoDate(new Date(d0.getFullYear(), d0.getMonth() + i, Math.min(d0.getDate(), new Date(d0.getFullYear(), d0.getMonth() + i + 1, 0).getDate()))),
        // only the first one can already be paid
        paid: i === 0 ? base.paid : false,
        installment: repeat === 'installments' ? { number: i + 1, total: n } : undefined,
        recurring: repeat === 'fixed' || undefined,
      }));
    }
    actions.save(list);
    toast.success(next ? (list.length > 1 ? t('pages.finance.texts.transactionsCreated', { n: list.length }) : t('pages.finance.texts.transactionCreated')) : t('pages.finance.texts.transactionSaved'), tc(base.description));
    onClose();
  };

  const remove = async () => {
    const sim = await confirm.remove({ title: t('pages.finance.texts.deleteTransaction'), message: t('pages.finance.texts.leavesBalancesReports', { description: l.description }), acceptLabel: tc('Excluir') });
    if (!sim) return;
    actions.remove([l.id]);
    toast.success(t('pages.finance.texts.transactionDeleted'), tc(l.description));
    onClose();
  };

  const paidLabel = l.type === 'income' ? tc('Já recebi') : l.type === 'transfer' ? tc('Já transferi') : tc('Já paguei');

  return (
    <Dialog
      open
      onClose={onClose}
      title={next ? t('pages.finance.texts.newTransaction') : t('pages.finance.texts.editTransaction')}
      subtitle={tc(SPACES.find((e) => e.id === l.space)?.name)}
      icon={l.type === 'transfer' ? 'arrow-left-right' : l.type === 'income' ? 'trending-up' : 'trending-down'}
      size="medium"
      fullScreenBelow="sm"
      footer={
        <>
          {!next && <Button label={t('pages.finance.texts.delete')} icon="trash-2" severity="danger" appearance="text" onClick={remove} className="fin-dialog-delete" />}
          <Button label={t('pages.finance.texts.cancel')} severity="secondary" appearance="outline" onClick={onClose} />
          <Button label={t('pages.finance.texts.save')} icon="check" onClick={save} />
        </>
      }
    >
      <form
        className="fin-form"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <ChoiceGroup
          ariaLabel={tc("Tipo")}
          className="fin-form-full"
          options={TYPES(t)}
          value={l.type}
          onChange={(type) => change({ type, category: undefined, contact: undefined, paid: type !== 'income' ? l.paid : false })}
          disabled={!next && !!l.installment}
        />
        <TextField className="fin-form-full" label={t('pages.finance.texts.description')} required value={l.description} onChange={(description) => change({ description })} error={show(errors.description)} autoFocus={next} />
        <CurrencyField label={repeat === 'installments' ? t('pages.finance.texts.totalAmount') : t('pages.finance.texts.amount')} required value={l.value || null} onChange={(v) => change({ value: v ?? 0 })} error={show(errors.value)} />
        <DateField label={l.paid ? t('pages.finance.texts.date') : t('pages.finance.texts.dueDate')} required value={l.date} onChange={(data) => change({ date: data })} error={show(errors.data)} />
        <SelectField
          label={l.type === 'transfer' ? t('pages.finance.texts.from') : l.type === 'income' ? t('pages.finance.texts.receivedIntoAccount') : t('pages.finance.texts.paid')}
          required
          options={accounts.filter((c) => l.type === 'expense' || c.type !== 'card').map((c) => ({ value: c.id, label: `${tc(c.name)} · ${tc(c.institution)}` }))}
          value={l.account}
          onChange={(account) => account && change({ account })}
        />
        {l.type === 'transfer' ? (
          <SelectField
            label={t('pages.finance.texts.to')}
            required
            options={accounts.filter((c) => c.id !== l.account).map((c) => ({ value: c.id, label: `${tc(c.name)} · ${tc(c.institution)}` }))}
            value={l.targetAccount ?? null}
            onChange={(targetAccount) => change({ targetAccount: targetAccount ?? undefined })}
            error={show(errors.targetAccount)}
          />
        ) : (
          <SelectField
            label={t('pages.finance.texts.category')}
            required
            withSearch
            options={categories.map((c) => ({ value: c.id, label: tc(c.name) }))}
            value={l.category ?? null}
            onChange={(category) => change({ category: category ?? undefined })}
            error={show(errors.category)}
          />
        )}
        {l.space === 'business' && l.type !== 'transfer' && (
          <>
            <SelectField
              label={l.type === 'income' ? t('pages.finance.texts.customer') : t('pages.finance.texts.supplier')}
              placeholder={t('pages.finance.texts.none')}
              clearButton
              withSearch
              options={contacts.map((c) => ({ value: c.id, label: tc(c.name) }))}
              value={l.contact ?? null}
              onChange={(contact) => change({ contact: contact ?? undefined })}
            />
            <SelectField
              label={t('pages.finance.texts.costCenter')}
              placeholder={t('pages.finance.texts.none')}
              clearButton
              options={COST_CENTERS.map((c) => ({ value: c.id, label: tc(c.name) }))}
              value={l.costCenter ?? null}
              onChange={(costCenter) => change({ costCenter: costCenter ?? undefined })}
            />
          </>
        )}
        {next && (
          <>
            <ChoiceGroup
              label={t('pages.finance.texts.repeat')}
              options={[
                { value: 'none', label: t('pages.finance.texts.no') },
                { value: 'installments', label: t('pages.finance.texts.installments') },
                { value: 'fixed', label: t('pages.finance.texts.everyMonth') },
              ]}
              value={repeat}
              onChange={(v) => setRepeat(v as Repeat)}
            />
            {repeat !== 'none' ? (
              <TextField
                label={repeat === 'installments' ? t('pages.finance.texts.installments2') : t('pages.finance.texts.howManyMonths')}
                type="number"
                min={2}
                max={60}
                value={times}
                onChange={setTimes}
                error={show(errors.times)}
                tooltip={repeat === 'installments' && l.value > 0 && !errors.times ? t('pages.finance.texts.of', { n, value: splitInstallments(l.value, n).at(-1)!.toLocaleString(activeLocale(), { style: 'currency', currency: 'BRL' }) }) : undefined}
              />
            ) : (
              <span />
            )}
          </>
        )}
        {!next && l.installment && (
          <p className="fin-form-full fin-form-note">
            <Icon icon="info" />{t('pages.finance.texts.installmentChangeAppliesOnly', { number: l.installment.number, total: l.installment.total })}</p>
        )}
        <CheckboxField className="fin-form-full" appearance="switch" label={paidLabel} value={l.paid} onChange={(paid) => change({ paid })} />
        <TextareaField className="fin-form-full" label={t('pages.finance.texts.note')} rows={2} maxLength={300} value={l.note ?? ''} onChange={(note) => change({ note: note || undefined })} />
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

// ---------- shared header ----------

export function NewTransactionButton({ size }: { size?: 'small' }) {
  const { t } = useT();
  const open = useTransactionEditor();
  return (
    <DropdownMenu
      label={t('pages.finance.texts.newTransaction')}
      icon="plus"
      split
      size={size}
      align="end"
      onMainClick={() => open('expense')}
      items={[
        { id: 'expense', label: t('pages.finance.texts.expense'), icon: 'trending-down' },
        { id: 'income', label: t('pages.finance.texts.income'), icon: 'trending-up' },
        { id: 'transfer', label: t('pages.finance.texts.transfer'), icon: 'arrow-left-right' },
      ]}
      onSelect={(id) => open(id as TransactionType)}
    />
  );
}

export function FinanceHeader({ title, icon, withoutPeriod, actions: extras, children }: { title: string; icon: string; withoutPeriod?: boolean; actions?: ReactNode; children?: ReactNode }) {
  const { period } = useFinance();
  return (
    <PageHeader
      title={title}
      icon={icon}
      breadcrumb
      actions={
        <>
          {!withoutPeriod && <PeriodNavigator value={period} onChange={actions.changePeriod} />}
          <HideAmountsButton />
          {extras ?? <NewTransactionButton />}
        </>
      }
    >
      {children}
    </PageHeader>
  );
}
