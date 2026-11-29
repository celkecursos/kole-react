import { useState } from 'react';
import {
  Button,
  DateField,
  CurrencyField,
  SelectField,
  TextField,
  Card,
  Dialog,
  Icon,
  DropdownMenu,
  Progress,
  Money,
  EmptyState,
  daysBetween,
  formatCurrency,
  formatPercent,
  sumCurrency,
  relativeTime,
  useConfirm,
  useToast,
  type ProgressColor,
} from '../../../../src';
import { day, today, newId, type Goal } from './data';
import { FinanceHeader, dataBr, useCurrency } from './common';
import { actions, useFinance } from './state';
import { useT, type DemoTranslator } from '../../../i18n/useT';

const COLORS = (t: DemoTranslator['t']): { value: ProgressColor; label: string }[] => ([
  { value: 'success', label: t('pages.finGoals.texts.green') },
  { value: 'info', label: t('pages.finGoals.texts.blue') },
  { value: 'accent', label: t('pages.finGoals.texts.purple') },
  { value: 'warning', label: t('pages.finGoals.texts.orange') },
  { value: 'primary', label: t('pages.finGoals.texts.mainColor') },
]);
const ICONS = (t: DemoTranslator['t']) => ([
  { value: 'piggy-bank', label: t('pages.finGoals.texts.piggyBank') },
  { value: 'shield-check', label: t('pages.finGoals.texts.protection') },
  { value: 'plane', label: t('pages.finGoals.texts.trip') },
  { value: 'car', label: t('pages.finGoals.texts.car') },
  { value: 'house', label: t('pages.finGoals.texts.home') },
  { value: 'graduation-cap', label: t('pages.finGoals.texts.studies') },
  { value: 'camera', label: t('pages.finGoals.texts.equipment') },
  { value: 'target', label: t('pages.finGoals.texts.target') },
]);

/** Whole months until the deadline (at least 1). */
const monthsUntil = (due: string) => Math.max(1, Math.ceil(daysBetween(today(), due) / 30.44));

function GoalDialog({ initial, onClose }: { initial: Goal; onClose: () => void }) {
  const { t, tc } = useT();
  const toast = useToast();
  const [m, setM] = useState(initial);
  const [attempted, setAttempted] = useState(false);
  const next = !initial.name;
  const errors = {
    name: !m.name.trim() ? tc('Dê um nome à meta') : undefined,
    target: !(m.target > 0) ? tc('Informe o valor') : undefined,
    due: !m.due || m.due <= day(0) ? tc('Escolha uma data futura') : undefined,
  };
  const save = () => {
    setAttempted(true);
    if (Object.values(errors).some(Boolean)) return;
    actions.saveMeta({ ...m, name: m.name.trim() });
    toast.success(next ? t('pages.finGoals.texts.goalCreated') : t('pages.finGoals.texts.goalSaved'), tc(m.name));
    onClose();
  };
  return (
    <Dialog
      open
      onClose={onClose}
      title={next ? t('pages.finGoals.texts.newGoal') : t('pages.finGoals.texts.editGoal')}
      icon="target"
      size="small"
      footer={
        <>
          <Button label={t('pages.finGoals.texts.cancel')} severity="secondary" appearance="outline" onClick={onClose} />
          <Button label={t('pages.finGoals.texts.save')} icon="check" onClick={save} />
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
        <TextField className="fin-form-full" label={t('pages.finGoals.texts.name')} required value={m.name} onChange={(name) => setM({ ...m, name })} error={attempted ? errors.name : undefined} autoFocus />
        <CurrencyField label={t('pages.finGoals.texts.howMuchYouWant')} required value={m.target || null} onChange={(v) => setM({ ...m, target: v ?? 0 })} error={attempted ? errors.target : undefined} />
        <CurrencyField label={t('pages.finGoals.texts.alreadySaved')} value={m.saved || null} onChange={(v) => setM({ ...m, saved: v ?? 0 })} />
        <DateField label={t('pages.finGoals.texts.when')} required value={m.due} onChange={(due) => setM({ ...m, due })} error={attempted ? errors.due : undefined} />
        <SelectField label={t('pages.finGoals.texts.icon')} options={ICONS(t)} value={m.icon} onChange={(icon) => icon && setM({ ...m, icon })} />
        <SelectField label={t('pages.finGoals.texts.color')} options={COLORS(t)} value={m.color as ProgressColor} onChange={(color) => color && setM({ ...m, color })} />
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

function Save({ goal }: { goal: Goal }) {
  const { t, language } = useT();
  const toast = useToast();
  const [value, setValue] = useState<number | null>(null);
  return (
    <DropdownMenu label={t('pages.finGoals.texts.saveMoney')} icon="plus" size="small" appearance="soft" noArrow closeOn="outside" align="start">
      {(close) => (
        <form
          className="fin-budget-edit"
          onSubmit={(e) => {
            e.preventDefault();
            if (!value) return;
            actions.saveMeta({ ...goal, saved: sumCurrency([goal.saved, value]) });
            toast.success(t('pages.finGoals.texts.amountSaved'), t('pages.finGoals.texts.into', { value: formatCurrency(value, { language }), name: goal.name }));
            setValue(null);
            close();
          }}
        >
          <CurrencyField label={t('pages.finGoals.texts.saveInto', { name: goal.name })} value={value} onChange={setValue} autoFocus />
          <Button type="submit" label={t('pages.finGoals.texts.saveMoney')} size="small" disabled={!value} />
        </form>
      )}
    </DropdownMenu>
  );
}

export function Goals() {
  const { t, language, tc } = useT();
  const { space, goals } = useFinance();
  const currency = useCurrency();
  const confirm = useConfirm();
  const toast = useToast();
  const [editing, setEditing] = useState<Goal | null>(null);
  const list = goals.filter((m) => m.space === space);
  const target = sumCurrency(list.map((m) => m.target));
  const saved = sumCurrency(list.map((m) => Math.min(m.saved, m.target)));
  const byMonth = sumCurrency(list.filter((m) => m.saved < m.target).map((m) => (m.target - m.saved) / monthsUntil(m.due)));

  const remove = async (m: Goal) => {
    if (!(await confirm.remove({ title: t('pages.finGoals.texts.deleteGoal'), message: t('pages.finGoals.texts.leavesListMoneySaved', { name: m.name }), acceptLabel: tc('Excluir') }))) return;
    actions.deleteMeta(m.id);
    toast.success(t('pages.finGoals.texts.goalDeleted'), tc(m.name));
  };
  const next = () => setEditing({ id: newId(), space, name: '', icon: 'piggy-bank', color: 'ok', target: 0, saved: 0, due: day(365) });

  return (
    <div className="demo-stack">
      <FinanceHeader title={t('pages.finGoals.title')} icon="target" withoutPeriod actions={<Button label={t('pages.finGoals.texts.newGoal')} icon="plus" onClick={next} />}>
        {list.length > 0 && (
          <p className="fin-goals-summary">
            <Money value={saved} strong />{t('pages.finGoals.texts.saved')}<Money value={target} cents={false} /> ({formatPercent(target ? (saved / target) * 100 : 0, { decimals: 0 , language })}{t('pages.finGoals.texts.meetDeadlinesSaveAbout')}<strong>{currency(byMonth, { cents: false })}{t('pages.finGoals.texts.perMonth')}</strong>.
          </p>
        )}
      </FinanceHeader>

      {list.length === 0 ? (
        <Card>
          <EmptyState title={t('pages.finGoals.texts.noGoalsYet')} description={t('pages.finGoals.texts.goalHelpsYouSave')} icon="target">
            <Button label={t('pages.finGoals.texts.createFirstGoal')} icon="plus" onClick={next} />
          </EmptyState>
        </Card>
      ) : (
        <div className="fin-grid fin-grid--goals">
          {list.map((m) => {
            const share = m.target ? Math.min(1, m.saved / m.target) : 0;
            const remaining = Math.max(0, m.target - m.saved);
            const months = monthsUntil(m.due);
            const ready = remaining === 0;
            return (
              <Card
                key={m.id}
                className="fin-goal"
                tools={
                  <DropdownMenu
                    icon="ellipsis"
                    aria-label={t('pages.finGoals.texts.actions', { name: m.name })}
                    noArrow
                    appearance="text"
                    severity="secondary"
                    size="small"
                    align="end"
                    items={[
                      { id: 'editar', label: t('pages.finGoals.texts.edit'), icon: 'pencil' },
                      { id: 'excluir', label: t('pages.finGoals.texts.delete'), icon: 'trash-2', destructive: true },
                    ]}
                    onSelect={(id) => (id === 'editar' ? setEditing(m) : remove(m))}
                  />
                }
                title={
                  <span className="fin-goal-title">
                    <span className={`fin-goal-icon fin-goal-icon--${m.color}`} aria-hidden="true">
                      <Icon icon={m.icon} />
                    </span>
                    {tc(m.name)}
                  </span>
                }
              >
                <div className="fin-goal-values">
                  <Money value={m.saved} size="accent" />
                  <span>{t('pages.finGoals.texts.of')}<Money value={m.target} cents={false} />
                  </span>
                </div>
                <Progress value={share * 100} color={m.color as ProgressColor} height="md" showValue="end" label={`${tc(m.name)}: ${formatPercent(share * 100, { decimals: 0 , language })}`} />
                <dl className="fin-goal-data">
                  <div>
                    <dt>{t('pages.finGoals.texts.deadline')}</dt>
                    <dd>
                      {dataBr(m.due)} <small>({relativeTime(m.due, today(), language)})</small>
                    </dd>
                  </div>
                  <div>
                    <dt>{ready ? tc('Situação') : tc('Guardar por mês')}</dt>
                    <dd>{ready ? <strong className="fin-ok">{t('pages.finGoals.texts.goalReached')}</strong> : <Money value={remaining / months} strong />}</dd>
                  </div>
                </dl>
                {!ready && <Save goal={m} />}
              </Card>
            );
          })}
        </div>
      )}
      {editing && <GoalDialog key={editing.id} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
