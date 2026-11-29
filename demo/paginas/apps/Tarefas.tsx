import { useState } from 'react';
import {
  Badge,
  Button,
  PageHeader,
  DateField,
  CheckboxField,
  SelectField,
  MultiSelectField,
  TextareaField,
  TextField,
  Dialog,
  Tag,
  PillFilter,
  Icon,
  TaskList,
  PRIORITIES,
  TASK_STATUSES,
  Status,
  daysBetween,
  normalize,
  relativeTime,
  useConfirm,
  useToast,
  type Priority,
  type TaskStatus,
} from '../../../src';
import { ETIQUETAS, LISTAS, PESSOAS, dia, etiquetas, pessoa, tarefasIniciais, type TarefaDemo } from './dados';
import './apps.css';
import { useT } from '../../i18n/useT';

type Visao = { tipo: 'meu-dia' } | { tipo: 'todas' } | { tipo: 'concluidas' } | { tipo: 'list'; id: string } | { tipo: 'etiqueta'; id: string };
type Prazo = 'todas' | 'atrasadas' | 'today' | 'week';

const OPCOES_PRIORIDADE = (['low', 'medium', 'high'] as Priority[]).map((p) => ({ value: p, label: PRIORITIES[p].label }));
const OPCOES_SITUACAO = (Object.keys(TASK_STATUSES) as TaskStatus[]).map((s) => ({ value: s, label: TASK_STATUSES[s].label }));
const feita = (t: TarefaDemo) => t.status === 'done';
const novoId = () => `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

const naVisao = (v: Visao) => (t: TarefaDemo) => {
  if (v.tipo === 'meu-dia') return !!t.meuDia;
  if (v.tipo === 'todas') return !feita(t);
  if (v.tipo === 'concluidas') return feita(t);
  if (v.tipo === 'list') return t.lista === v.id;
  return t.idsEtiquetas.includes(v.id);
};

/** Days until the due date (`null` without a date). */
const diasAte = (t: TarefaDemo) => (t.dueDate ? daysBetween(new Date(), t.dueDate) : null);
const noPrazo = (p: Prazo) => (t: TarefaDemo) => {
  if (p === 'todas') return true;
  const d = diasAte(t);
  if (d === null || feita(t)) return false;
  if (p === 'atrasadas') return d < 0;
  if (p === 'today') return d === 0;
  return d >= 0 && d <= 6;
};

export function PaginaTarefas() {
  const { t: tx, tc, idioma } = useT();
  const { t } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [tarefas, setTarefas] = useState(tarefasIniciais);
  const [visao, setVisao] = useState<Visao>({ tipo: 'meu-dia' });
  const [prazo, setPrazo] = useState<Prazo>('todas');
  const [prioridades, setPrioridades] = useState<Priority[]>([]);
  const [busca, setBusca] = useState('');
  const [nova, setNova] = useState('');
  // task open in the panel: id, or 'nova'
  const [aberta, setAberta] = useState<string | null>(null);

  const daVisao = tarefas.filter(naVisao(visao));
  const contar = (p: Prazo) => daVisao.filter(noPrazo(p)).length;
  const termo = normalize(busca);
  const filtro = (t: TarefaDemo) =>
    naVisao(visao)(t) && noPrazo(prazo)(t) && (!prioridades.length || (!!t.priority && prioridades.includes(t.priority))) && (!termo || normalize(t.title).includes(termo));

  const tituloVisao =
    visao.tipo === 'meu-dia'
      ? t('paginas.tarefas.textos.meuDia')
      : visao.tipo === 'todas'
        ? t('paginas.tarefas.titulo')
        : visao.tipo === 'concluidas'
          ? t('paginas.tarefas.textos.concluidas')
          : visao.tipo === 'list'
            ? LISTAS.find((l) => l.id === visao.id)!.rotulo
            : t('paginas.tarefas.textos.etiqueta', { nome: ETIQUETAS.find((e) => e.id === visao.id)!.label });

  // the list row: tags and assignee come from the ids
  const linhas = tarefas.map((t) => ({
    ...t,
    done: feita(t),
    tags: etiquetas(t.idsEtiquetas),
    assignees: t.idResponsavel ? [pessoa(t.idResponsavel)] : [],
  }));

  const mudar = (id: string, parcial: Partial<TarefaDemo>) => setTarefas((ts) => ts.map((t) => (t.id === id ? { ...t, ...parcial } : t)));
  const adicionar = () => {
    const titulo = nova.trim();
    if (!titulo) return;
    setTarefas((ts) => [
      {
        id: novoId(),
        title: titulo,
        status: 'open',
        priority: 'medium',
        idsEtiquetas: visao.tipo === 'etiqueta' ? [visao.id] : [],
        lista: visao.tipo === 'list' ? visao.id : undefined,
        meuDia: visao.tipo === 'meu-dia',
        idResponsavel: 'ana',
        criadaEm: new Date(),
      },
      ...ts,
    ]);
    setNova('');
    toast.success(t('paginas.tarefas.textos.tarefaCriada'));
  };
  const excluir = async (t: TarefaDemo) => {
    if (!(await confirmar.remove({ title: tx('paginas.tarefas.textos.excluirATarefa'), message: tx('paginas.tarefas.textos.tituloSeraExcluida', { titulo: t.title }), acceptLabel: tc('Excluir') }))) return;
    setTarefas((ts) => ts.filter((x) => x.id !== t.id));
    setAberta(null);
    toast.success(tx('paginas.tarefas.textos.tarefaExcluida'));
  };

  const itemVisao = (v: Visao, rotulo: string, icone: string, n: number, cor?: string) => {
    const ativo = JSON.stringify(v) === JSON.stringify(visao);
    return (
      <li key={rotulo}>
        <button type="button" className={`demo-tarefas-visao${ativo ? ' is-active' : ''}`} aria-current={ativo ? 'page' : undefined} onClick={() => setVisao(v)}>
          {cor ? <span className={`demo-tarefas-ponto kl-kanban-color--${cor}`} aria-hidden="true" /> : <Icon icon={icone} className="demo-tarefas-ic" />}
          <span className="demo-tarefas-visao-rotulo">{rotulo}</span>
          {n > 0 && <Badge color="neutral" appearance="soft" format="pill" label={String(n)} />}
        </button>
      </li>
    );
  };

  const tarefaAberta = aberta && aberta !== 'nova' ? tarefas.find((t) => t.id === aberta) : undefined;
  const hoje = new Intl.DateTimeFormat(idioma, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div className="demo-tarefas">
      <nav className="demo-tarefas-lado" aria-label={t('paginas.tarefas.textos.visoesDeTarefas')}>
        <ul>
          {itemVisao({ tipo: 'meu-dia' }, t('paginas.tarefas.textos.meuDia'), 'sun', tarefas.filter((t) => t.meuDia && !feita(t)).length)}
          {itemVisao({ tipo: 'todas' }, t('paginas.tarefas.titulo'), 'list-todo', tarefas.filter((t) => !feita(t)).length)}
          {itemVisao({ tipo: 'concluidas' }, t('paginas.tarefas.textos.concluidas'), 'circle-check', tarefas.filter(feita).length)}
        </ul>
        <h2 className="demo-tarefas-lado-titulo">{t('paginas.tarefas.textos.minhasListas')}</h2>
        <ul>{LISTAS.map((l) => itemVisao({ tipo: 'list', id: l.id }, l.rotulo, '', tarefas.filter((t) => t.lista === l.id && !feita(t)).length, l.cor))}</ul>
        <h2 className="demo-tarefas-lado-titulo">{t('paginas.tarefas.textos.etiquetas')}</h2>
        <div className="demo-tarefas-etiquetas">
          {ETIQUETAS.filter((e) => tarefas.some((t) => t.idsEtiquetas.includes(e.id))).map((e) => {
            const ativo = visao.tipo === 'etiqueta' && visao.id === e.id;
            return (
              <button
                key={e.id}
                type="button"
                className={`demo-tarefas-etiqueta${ativo ? ' is-active' : ''}`}
                aria-pressed={ativo}
                onClick={() => setVisao(ativo ? { tipo: 'todas' } : { tipo: 'etiqueta', id: e.id })}
              >
                <Tag label={tc(e.label)} color={e.color} />
              </button>
            );
          })}
        </div>
      </nav>

      <div className="demo-pilha demo-tarefas-principal">
        <PageHeader
          title={tituloVisao}
          icon={visao.tipo === 'meu-dia' ? 'sun' : 'list-todo'}
          breadcrumb
          actions={<Button label={t('paginas.tarefas.textos.novaTarefa')} icon="plus" onClick={() => setAberta('nova')} />}
        >
          {visao.tipo === 'meu-dia' ? t('paginas.tarefas.textos.diaOQueVocePlanejou', { dia: `${hoje.charAt(0).toUpperCase()}${hoje.slice(1)}` }) : tc('Arraste pela alça para mudar a ordem.')}
        </PageHeader>

        <form
          className="demo-tarefas-nova"
          onSubmit={(e) => {
            e.preventDefault();
            adicionar();
          }}
        >
          <TextField icon="plus" placeholder={t('paginas.tarefas.textos.adicionarTarefaEEnter')} aria-label={t('paginas.tarefas.textos.tituloDaNovaTarefa')} value={nova} onChange={setNova} />
          <Button type="submit" label={t('paginas.tarefas.textos.adicionar')} disabled={!nova.trim()} />
        </form>

        <div className="demo-apps-filtros">
          <PillFilter<Prazo>
            label={t('paginas.tarefas.textos.prazo')}
            value={prazo}
            onChange={setPrazo}
            layout="scroll"
            options={[
              { value: 'todas', label: t('paginas.tarefas.textos.todasValor', { valor: contar('todas') }) },
              { value: 'atrasadas', label: t('paginas.tarefas.textos.atrasadasValor', { valor: contar('atrasadas') }) },
              { value: 'today', label: t('paginas.tarefas.textos.hojeValor', { valor: contar('today') }) },
              { value: 'week', label: t('paginas.tarefas.textos.estaSemanaValor', { valor: contar('week') }) },
            ]}
          />
          <MultiSelectField placeholder={t('paginas.tarefas.textos.prioridade')} aria-label={t('paginas.tarefas.textos.prioridade')} options={OPCOES_PRIORIDADE} value={prioridades} onChange={setPrioridades} />
          <TextField icon="search" placeholder={t('paginas.tarefas.textos.buscarTarefa')} aria-label={t('paginas.tarefas.textos.buscarTarefa')} value={busca} onChange={setBusca} />
        </div>

        <TaskList
          label={tituloVisao}
          tasks={linhas}
          filter={filtro}
          selected={aberta ?? undefined}
          onOpen={(t) => setAberta(t.id)}
          onComplete={(t, c) => {
            mudar(t.id, { status: c ? 'done' : 'open' });
            toast.success(c ? tx('paginas.tarefas.textos.tarefaConcluida') : tx('paginas.tarefas.textos.tarefaReaberta'));
          }}
          onReorder={(nova) => {
            setTarefas(nova);
            toast.info(t('paginas.tarefas.textos.ordemDasTarefasSalva'));
          }}
          emptyTitle={visao.tipo === 'meu-dia' && !busca ? t('paginas.tarefas.textos.seuDiaEstaLivre') : t('paginas.tarefas.textos.nenhumaTarefaEncontrada')}
          emptyDescription={visao.tipo === 'meu-dia' && !busca ? t('paginas.tarefas.textos.adicioneTarefasAoMeu') : t('paginas.tarefas.textos.crieUmaTarefaOu')}
        />
      </div>

      {aberta && (
        <PainelTarefa
          key={aberta}
          tarefa={tarefaAberta}
          aoFechar={() => setAberta(null)}
          aoSalvar={(t) => {
            setTarefas((ts) => (ts.some((x) => x.id === t.id) ? ts.map((x) => (x.id === t.id ? t : x)) : [t, ...ts]));
            toast.success(tarefaAberta ? tx('paginas.tarefas.textos.tarefaSalva') : tx('paginas.tarefas.textos.tarefaCriada'));
            setAberta(null);
          }}
          aoExcluir={excluir}
        />
      )}
    </div>
  );
}

function PainelTarefa({
  tarefa,
  aoFechar,
  aoSalvar,
  aoExcluir,
}: {
  tarefa?: TarefaDemo;
  aoFechar: () => void;
  aoSalvar: (t: TarefaDemo) => void;
  aoExcluir: (t: TarefaDemo) => void;
}) {
  const { t: tx, idioma, tc } = useT();
  const [t, setT] = useState<TarefaDemo>(
    () => tarefa ?? { id: novoId(), title: '', status: 'open', priority: 'medium', idsEtiquetas: [], idResponsavel: 'ana', criadaEm: new Date() },
  );
  const [erro, setErro] = useState('');
  const mudar = (p: Partial<TarefaDemo>) => setT((x) => ({ ...x, ...p }));
  const s = TASK_STATUSES[t.status];
  const salvar = (extra: Partial<TarefaDemo> = {}) => {
    if (!t.title.trim()) return setErro(tc('Informe o título da tarefa.'));
    aoSalvar({ ...t, ...extra, title: t.title.trim() });
  };

  return (
    <Dialog
      open
      appearance="side"
      size="medium"
      onClose={aoFechar}
      title={tarefa ? tx('paginas.tarefas.textos.detalhesDaTarefa') : tx('paginas.tarefas.textos.novaTarefa')}
      subtitle={tarefa ? tx('paginas.tarefas.textos.criadaValor', { valor: relativeTime(tarefa.criadaEm, undefined, idioma) }) : undefined}
      icon="list-todo"
      footer={
        <>
          {tarefa && <Button label={tx('paginas.tarefas.textos.excluir')} icon="trash-2" appearance="text" severity="danger" className="demo-apps-rodape-esq" onClick={() => aoExcluir(tarefa)} />}
          <Button label={tx('paginas.tarefas.textos.cancelar')} appearance="outline" severity="secondary" onClick={aoFechar} />
          <Button label={tx('paginas.tarefas.textos.salvar')} icon="save" onClick={() => salvar()} />
        </>
      }
    >
      <div className="demo-apps-form">
        {tarefa && (
          <div className="demo-tarefa-situacao">
            <Status label={tc(s.label)} severity={s.severity} icon={s.icon} />
            <div className="demo-apps-linha">
              {t.status !== 'in-progress' && t.status !== 'done' && (
                <Button label={tx('paginas.tarefas.textos.iniciar')} icon="play" appearance="outline" size="small" onClick={() => salvar({ status: 'in-progress' })} />
              )}
              {t.status !== 'locked' && t.status !== 'done' && (
                <Button label={tx('paginas.tarefas.textos.bloquear')} icon="lock" appearance="outline" severity="danger" size="small" onClick={() => salvar({ status: 'locked' })} />
              )}
              {t.status === 'done' ? (
                <Button label={tx('paginas.tarefas.textos.reabrir')} icon="rotate-cw" appearance="outline" severity="secondary" size="small" onClick={() => salvar({ status: 'open' })} />
              ) : (
                <Button label={tx('paginas.tarefas.textos.concluir')} icon="circle-check" severity="success" size="small" onClick={() => salvar({ status: 'done' })} />
              )}
            </div>
          </div>
        )}
        <TextField label={tx('paginas.tarefas.textos.titulo')} required value={t.title} onChange={(v) => (mudar({ title: v }), setErro(''))} error={erro} autoFocus={!tarefa} />
        <TextareaField label={tx('paginas.tarefas.textos.descricao')} placeholder={tx('paginas.tarefas.textos.detalhesContextoLinks')} value={t.descricao ?? ''} onChange={(v) => mudar({ descricao: v || undefined })} rows={3} />
        <div className="demo-grade-2 demo-tarefa-campos">
          <SelectField label={tx('paginas.tarefas.textos.situacao')} options={OPCOES_SITUACAO} value={t.status} onChange={(v) => v && mudar({ status: v })} />
          <SelectField label={tx('paginas.tarefas.textos.prioridade')} options={OPCOES_PRIORIDADE} value={t.priority ?? null} onChange={(v) => mudar({ priority: v ?? undefined })} clearButton placeholder={tx('paginas.tarefas.textos.semPrioridade')} />
          <DateField label={tx('paginas.tarefas.textos.vencimento')} value={typeof t.dueDate === 'string' ? t.dueDate : ''} onChange={(v) => mudar({ dueDate: v || undefined })} />
          <SelectField
            label={tx('paginas.tarefas.textos.responsavel')}
            options={PESSOAS.map((p) => ({ value: p.id, label: tc(p.name) }))}
            value={t.idResponsavel ?? null}
            onChange={(v) => mudar({ idResponsavel: v ?? undefined })}
            clearButton
            placeholder={tx('paginas.tarefas.textos.ninguem')}
          />
          <SelectField label={tx('paginas.tarefas.textos.lista')} options={LISTAS.map((l) => ({ value: l.id, label: tc(l.rotulo) }))} value={t.lista ?? null} onChange={(v) => mudar({ lista: v ?? undefined })} clearButton placeholder={tx('paginas.tarefas.textos.semLista')} />
          <MultiSelectField label={tx('paginas.tarefas.textos.etiquetas')} options={ETIQUETAS.map((e) => ({ value: e.id, label: tc(e.label) }))} value={t.idsEtiquetas} onChange={(v) => mudar({ idsEtiquetas: v })} />
        </div>
        <div className="demo-apps-linha">
          <Button label={tx('paginas.tarefas.textos.hoje')} appearance="text" size="small" onClick={() => mudar({ dueDate: dia(0) })} />
          <Button label={tx('paginas.tarefas.textos.amanha')} appearance="text" size="small" onClick={() => mudar({ dueDate: dia(1) })} />
          <Button label={tx('paginas.tarefas.textos.proximaSemana')} appearance="text" size="small" onClick={() => mudar({ dueDate: dia(7) })} />
        </div>
        <CheckboxField label={tx('paginas.tarefas.textos.noMeuDia')} appearance="switch" value={!!t.meuDia} onChange={(v) => mudar({ meuDia: v })} />
      </div>
    </Dialog>
  );
}
