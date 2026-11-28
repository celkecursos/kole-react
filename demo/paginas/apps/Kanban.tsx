import { useMemo, useState, type ReactNode } from 'react';
import {
  Button,
  PageHeader,
  DateField,
  CheckboxField,
  SelectField,
  MultiSelectField,
  TextareaField,
  TextField,
  Card,
  KanbanCard,
  Dialog,
  ChoiceGroup,
  AvatarGroup,
  Kanban,
  CardList,
  PRIORITIES,
  Progress,
  EmptyState,
  normalize,
  relativeTime,
  useConfirm,
  useToast,
  type KanbanColor,
  type Priority,
} from '../../../src';
import {
  ETIQUETAS,
  PESSOAS,
  dia,
  etiquetas,
  formatarMoeda,
  pessoa,
  pessoas,
  quadrosIniciais,
  type CartaoDemo,
  type ColunaDemo,
  type QuadroDemo,
} from './dados';
import './apps.css';
import { useT, type TradutorDemo } from '../../i18n/useT';

const OPCOES_PRIORIDADE = (Object.keys(PRIORITIES) as Priority[]).map((p) => ({ value: p, label: PRIORITIES[p].label }));
const OPCOES_PESSOAS = PESSOAS.map((p) => ({ value: p.id, label: p.name }));
const OPCOES_ETIQUETAS = ETIQUETAS.map((e) => ({ value: e.id, label: e.label }));
const CORES_QUADRO = (t: TradutorDemo['t']): { value: KanbanColor; label: string }[] => ([
  { value: 'primary', label: t('paginas.kanban.textos.azul') },
  { value: 'chart-3', label: t('paginas.kanban.textos.verde') },
  { value: 'chart-2', label: t('paginas.kanban.textos.laranja') },
  { value: 'chart-4', label: t('paginas.kanban.textos.roxo') },
  { value: 'chart-5', label: t('paginas.kanban.textos.rosa') },
]);

const contarCartoes = (q: QuadroDemo) => q.colunas.reduce((n, c) => n + c.items.length, 0);
const concluidos = (q: QuadroDemo) => q.colunas.find((c) => c.id === q.colunaConcluida)?.items.length ?? 0;
const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Listagem (/apps/kanban) e quadro (/apps/kanban/<id>), com os quadros guardados aqui enquanto a demo está aberta. */
export function PaginaKanban({ rota, navegar }: { rota: string; navegar: (rota: string) => void }) {
  const { t } = useT();
  const [quadros, setQuadros] = useState(quadrosIniciais);
  const id = rota.startsWith('/apps/kanban/') ? rota.slice('/apps/kanban/'.length) : null;
  const alterar = (qid: string, f: (q: QuadroDemo) => QuadroDemo) => setQuadros((qs) => qs.map((q) => (q.id === qid ? { ...f(q), atualizado: new Date() } : q)));
  const alternarFavorito = (qid: string) => setQuadros((qs) => qs.map((q) => (q.id === qid ? { ...q, favorito: !q.favorito } : q)));

  if (!id)
    return (
      <ListaQuadros
        quadros={quadros}
        abrir={(q) => navegar(`/apps/kanban/${q.id}`)}
        alternarFavorito={alternarFavorito}
        criar={(q) => {
          setQuadros((qs) => [q, ...qs]);
          navegar(`/apps/kanban/${q.id}`);
        }}
      />
    );

  const quadro = quadros.find((q) => q.id === id);
  if (!quadro)
    return (
      <div className="demo-pilha">
        <PageHeader title={t('paginas.kanban.textos.naoEncontrado')} icon="square-kanban" />
        <EmptyState title={t('paginas.kanban.textos.naoEncontrado')} description={t('paginas.kanban.textos.oQuadroQueVoce')} icon="square-kanban">
          <Button label={t('paginas.kanban.textos.voltarParaOsQuadros')} icon="arrow-left" onClick={() => navegar('/apps/kanban')} />
        </EmptyState>
      </div>
    );

  return <PaginaQuadro key={quadro.id} quadro={quadro} alterar={(f) => alterar(quadro.id, f)} alternarFavorito={() => alternarFavorito(quadro.id)} />;
}

// ------------------------------------------------------------- listagem

function ListaQuadros({
  quadros,
  abrir,
  alternarFavorito,
  criar,
}: {
  quadros: QuadroDemo[];
  abrir: (q: QuadroDemo) => void;
  alternarFavorito: (id: string) => void;
  criar: (q: QuadroDemo) => void;
}) {
  const { t, idioma, tc } = useT();
  const [busca, setBusca] = useState('');
  const [criando, setCriando] = useState(false);
  const termo = normalize(busca);
  const achados = quadros.filter((q) => !termo || normalize(`${tc(q.nome)} ${tc(q.descricao)}`).includes(termo));
  const favoritos = achados.filter((q) => q.favorito);

  const card = (q: QuadroDemo) => {
    const total = contarCartoes(q);
    const feitos = concluidos(q);
    return (
      <Card
        className={`demo-quadro kl-kanban-color--${q.cor}`}
        onClick={() => abrir(q)}
        aria-label={t('paginas.kanban.textos.abrirOQuadroNome', { nome: q.nome })}
        title={tc(q.nome)}
        subtitle={tc(q.descricao)}
        tools={
          <Button
            icon="star"
            appearance="text"
            severity={q.favorito ? 'accent' : 'secondary'}
            size="small"
            pressed={q.favorito}
            aria-label={q.favorito ? t('paginas.kanban.textos.tirarNomeDosFavoritos', { nome: q.nome }) : t('paginas.kanban.textos.favoritarNome', { nome: q.nome })}
            tooltip={q.favorito ? t('paginas.kanban.textos.tirarDosFavoritos') : t('paginas.kanban.textos.favoritar')}
            className={q.favorito ? 'demo-favorito is-favorito' : 'demo-favorito'}
            onClick={() => alternarFavorito(q.id)}
          />
        }
        footer={
          <div className="demo-quadro-rodape">
            <AvatarGroup people={pessoas(q.membros)} label={t('paginas.kanban.textos.membros')} />
            <small>{t('paginas.kanban.textos.atualizado')}{relativeTime(q.atualizado, undefined, idioma)}</small>
          </div>
        }
      >
        <div className="demo-quadro-numeros">
          <span>
            {q.colunas.length} {q.colunas.length === 1 ? tc('coluna') : tc('colunas')}
          </span>
          <span>
            {total} {total === 1 ? tc('cartão') : tc('cartões')}
          </span>
        </div>
        {total > 0 && q.colunaConcluida && (
          <Progress value={feitos} max={total} height="sm" showValue="end" color="success" label={t('paginas.kanban.textos.concluidosEmNome', { nome: q.nome })} />
        )}
      </Card>
    );
  };

  return (
    <div className="demo-pilha">
      <PageHeader
        title={t('paginas.kanban.titulo')}
        icon="square-kanban"
        breadcrumb
        actions={<Button label={t('paginas.kanban.textos.criarQuadro')} icon="plus" onClick={() => setCriando(true)} />}
      >{t('paginas.kanban.textos.organizeProjetosETarefas')}</PageHeader>
      <div className="demo-apps-barra">
        <TextField icon="search" placeholder={t('paginas.kanban.textos.buscarQuadro')} aria-label={t('paginas.kanban.textos.buscarQuadro')} value={busca} onChange={setBusca} />
      </div>
      {favoritos.length > 0 && (
        <section className="demo-apps-secao" aria-labelledby="quadros-favoritos">
          <h2 id="quadros-favoritos" className="demo-apps-secao-titulo">{t('paginas.kanban.textos.favoritos')}</h2>
          <CardList items={favoritos} card={card} getKey={(q) => q.id} minWidth="17rem" label={t('paginas.kanban.textos.quadrosFavoritos')} />
        </section>
      )}
      <section className="demo-apps-secao" aria-labelledby="quadros-todos">
        <h2 id="quadros-todos" className="demo-apps-secao-titulo">{t('paginas.kanban.textos.todosOsQuadros')}</h2>
        <CardList
          items={achados}
          card={card}
          getKey={(q) => q.id}
          minWidth="17rem"
          label={t('paginas.kanban.textos.todosOsQuadros')}
          emptyTitle={busca ? t('paginas.kanban.textos.nenhumQuadroEncontrado') : t('paginas.kanban.textos.nenhumQuadroAinda')}
          emptyDescription={busca ? t('paginas.kanban.textos.tenteOutraBusca') : t('paginas.kanban.textos.crieOPrimeiroQuadro')}
          emptyIcon="square-kanban"
        />
      </section>
      <DialogoNovoQuadro aberto={criando} aoFechar={() => setCriando(false)} aoCriar={criar} />
    </div>
  );
}

function DialogoNovoQuadro({ aberto, aoFechar, aoCriar }: { aberto: boolean; aoFechar: () => void; aoCriar: (q: QuadroDemo) => void }) {
  const { t, tc } = useT();
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cor, setCor] = useState<KanbanColor>('primary');
  const [modelo, setModelo] = useState<'basico' | 'vazio'>('basico');
  const [erro, setErro] = useState('');
  const fechar = () => {
    setNome('');
    setDescricao('');
    setErro('');
    aoFechar();
  };
  const criar = () => {
    if (!nome.trim()) return setErro(tc('Informe o nome do quadro.'));
    const colunas: ColunaDemo[] =
      modelo === 'basico'
        ? [
            { id: novoId('col'), title: t('paginas.kanban.textos.aFazer'), color: 'neutral', items: [] },
            { id: novoId('col'), title: t('paginas.kanban.textos.emAndamento'), color: 'info', items: [] },
            { id: 'feito', title: t('paginas.kanban.textos.concluido'), color: 'success', items: [] },
          ]
        : [];
    aoCriar({
      id: novoId('quadro'),
      nome: nome.trim(),
      descricao: descricao.trim(),
      cor,
      favorito: false,
      atualizado: new Date(),
      membros: ['ana'],
      colunaConcluida: modelo === 'basico' ? 'feito' : undefined,
      colunas,
    });
    fechar();
  };
  return (
    <Dialog
      open={aberto}
      onClose={fechar}
      title={t('paginas.kanban.textos.criarQuadro')}
      icon="square-kanban"
      footer={
        <>
          <Button label={t('paginas.kanban.textos.cancelar')} appearance="outline" severity="secondary" onClick={fechar} />
          <Button label={t('paginas.kanban.textos.criarQuadro')} icon="plus" onClick={criar} />
        </>
      }
    >
      <div className="demo-apps-form">
        <TextField label={t('paginas.kanban.textos.nome')} required value={nome} onChange={(v) => (setNome(v), setErro(''))} error={erro} autoFocus />
        <TextareaField label={t('paginas.kanban.textos.descricao')} value={descricao} onChange={setDescricao} rows={2} />
        <SelectField label={t('paginas.kanban.textos.cor')} options={CORES_QUADRO(t)} value={cor} onChange={(v) => v && setCor(v)} />
        <ChoiceGroup
          label={t('paginas.kanban.textos.colunas')}
          options={[
            { value: 'basico', label: t('paginas.kanban.textos.aFazerEmAndamento') },
            { value: 'vazio', label: t('paginas.kanban.textos.comecarSemColunas') },
          ]}
          value={modelo}
          onChange={(v) => setModelo(v as 'basico' | 'vazio')}
          appearance="radio"
        />
      </div>
    </Dialog>
  );
}

// ---------------------------------------------------------------- quadro

function PaginaQuadro({
  quadro,
  alterar,
  alternarFavorito,
}: {
  quadro: QuadroDemo;
  alterar: (f: (q: QuadroDemo) => QuadroDemo) => void;
  alternarFavorito: () => void;
}) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [busca, setBusca] = useState('');
  const [filtroEtiquetas, setFiltroEtiquetas] = useState<string[]>([]);
  const [filtroPessoas, setFiltroPessoas] = useState<string[]>([]);
  const [filtroPrioridades, setFiltroPrioridades] = useState<Priority[]>([]);
  // cartão aberto no detalhe: id existente, ou { coluna } para um novo
  const [aberto, setAberto] = useState<{ id?: string; coluna: string } | null>(null);

  const temFiltro = !!(busca || filtroEtiquetas.length || filtroPessoas.length || filtroPrioridades.length);
  const termo = normalize(busca);
  const filtro = useMemo(() => {
    if (!temFiltro) return undefined;
    return (c: CartaoDemo) =>
      (!termo || normalize(`${tc(c.titulo)} ${tc(c.descricao) ?? ''} ${c.negocio?.empresa ?? ''}`).includes(termo)) &&
      (!filtroEtiquetas.length || filtroEtiquetas.some((e) => c.etiquetas.includes(e))) &&
      (!filtroPessoas.length || filtroPessoas.some((p) => c.responsaveis.includes(p))) &&
      (!filtroPrioridades.length || (!!c.prioridade && filtroPrioridades.includes(c.prioridade)));
  }, [temFiltro, termo, filtroEtiquetas, filtroPessoas, filtroPrioridades]);
  const limpar = () => {
    setBusca('');
    setFiltroEtiquetas([]);
    setFiltroPessoas([]);
    setFiltroPrioridades([]);
  };

  const colunas = quadro.colunas;
  // títulos das colunas de exemplo no idioma; ao mudar, volta o título guardado (o que a pessoa digitou fica como está)
  const colunasNoIdioma = useMemo(() => colunas.map((c) => ({ ...c, title: tc(c.title) })), [colunas, tc]);
  const tituloGuardado = (cs: ColunaDemo[]) => cs.map((c) => ({ ...c, title: colunas.find((o) => o.id === c.id)?.title ?? c.title }));
  const mudarColunas = (f: (cs: ColunaDemo[]) => ColunaDemo[]) => alterar((q) => ({ ...q, colunas: f(q.colunas) }));
  const colunaDe = (id: string) => colunas.find((c) => c.items.some((i) => i.id === id));
  const cartaoAberto = aberto?.id ? colunas.flatMap((c) => c.items).find((i) => i.id === aberto.id) : undefined;

  const salvarCartao = (c: CartaoDemo, colunaId: string) => {
    mudarColunas((cs) => {
      const semEle = cs.map((col) => ({ ...col, items: col.items.filter((i) => i.id !== c.id) }));
      const daqui = cs.find((col) => col.items.some((i) => i.id === c.id));
      return semEle.map((col) => {
        if (col.id !== colunaId) return col;
        // na mesma coluna, fica no lugar; em outra, vai para o fim
        if (daqui?.id === colunaId) {
          const i = daqui.items.findIndex((x) => x.id === c.id);
          const itens = [...col.items];
          itens.splice(i, 0, c);
          return { ...col, items: itens };
        }
        return { ...col, items: [...col.items, c] };
      });
    });
    toast.success(aberto?.id ? t('paginas.kanban.textos.cartaoSalvo') : t('paginas.kanban.textos.cartaoCriado'));
    setAberto(null);
  };

  const excluirCartao = async (c: CartaoDemo) => {
    if (!(await confirmar.remove({ title: t('paginas.kanban.textos.excluirOCartao'), message: t('paginas.kanban.textos.tituloSeraExcluido', { titulo: c.titulo }), acceptLabel: tc('Excluir') }))) return;
    mudarColunas((cs) => cs.map((col) => ({ ...col, items: col.items.filter((i) => i.id !== c.id) })));
    setAberto(null);
    toast.success(t('paginas.kanban.textos.cartaoExcluido'));
  };

  return (
    <div className="demo-pilha">
      <PageHeader
        title={tc(quadro.nome)}
        icon="square-kanban"
        breadcrumb
        actions={
          <div className="demo-apps-acoes">
            <AvatarGroup people={pessoas(quadro.membros)} label={t('paginas.kanban.textos.membros')} max={4} size="2rem" />
            <Button
              icon="star"
              appearance="outline"
              severity={quadro.favorito ? 'accent' : 'secondary'}
              pressed={quadro.favorito}
              aria-label={quadro.favorito ? t('paginas.kanban.textos.tirarDosFavoritos') : t('paginas.kanban.textos.favoritar')}
              tooltip={quadro.favorito ? t('paginas.kanban.textos.tirarDosFavoritos') : t('paginas.kanban.textos.favoritar')}
              className={quadro.favorito ? 'demo-favorito is-favorito' : 'demo-favorito'}
              onClick={alternarFavorito}
            />
            {colunas.length > 0 && <Button label={t('paginas.kanban.textos.novoCartao')} icon="plus" onClick={() => setAberto({ coluna: colunas[0].id })} />}
          </div>
        }
      >
        {tc(quadro.descricao)}
      </PageHeader>

      {colunas.length > 0 && (
        <div className="demo-apps-filtros" role="search" aria-label={t('paginas.kanban.textos.filtrarCartoes')}>
          <TextField icon="search" placeholder={t('paginas.kanban.textos.buscarCartoes')} aria-label={t('paginas.kanban.textos.buscarCartoes')} value={busca} onChange={setBusca} />
          <MultiSelectField placeholder={t('paginas.kanban.textos.etiquetas')} aria-label={t('paginas.kanban.textos.etiquetas')} options={OPCOES_ETIQUETAS} value={filtroEtiquetas} onChange={setFiltroEtiquetas} />
          <MultiSelectField placeholder={t('paginas.kanban.textos.responsaveis')} aria-label={t('paginas.kanban.textos.responsaveis')} options={OPCOES_PESSOAS} value={filtroPessoas} onChange={setFiltroPessoas} />
          <MultiSelectField placeholder={t('paginas.kanban.textos.prioridade')} aria-label={t('paginas.kanban.textos.prioridade')} options={OPCOES_PRIORIDADE} value={filtroPrioridades} onChange={setFiltroPrioridades} />
          {temFiltro && <Button label={t('paginas.kanban.textos.limpar')} icon="funnel-x" appearance="text" severity="secondary" onClick={limpar} />}
        </div>
      )}

      <Kanban<CartaoDemo, ColunaDemo>
        label={t('paginas.kanban.textos.quadroNome', { nome: quadro.nome })}
        columns={colunasNoIdioma}
        onChange={(cs) => mudarColunas(() => tituloGuardado(cs))}
        onDrop={({ item, to: para, from: de }) => {
          if (para.column !== de.column) toast.info(t('paginas.kanban.textos.tituloFoiParaTitulo2', { titulo: item.titulo, titulo2: tc(colunas.find((c) => c.id === para.column)?.title) ?? '' }));
        }}
        onColumnDrop={() => toast.info(t('paginas.kanban.textos.ordemDasColunasSalva'))}
        filter={filtro}
        itemName={(c) => c.titulo}
        renderCard={(c, alca) => (
          <CartaoQuadro cartao={c} alca={alca} concluido={colunaDe(c.id)?.id === quadro.colunaConcluida} abrir={() => setAberto({ id: c.id, coluna: colunaDe(c.id)!.id })} />
        )}
        onCardAdd={(colunaId, titulo) =>
          mudarColunas((cs) => cs.map((c) => (c.id === colunaId ? { ...c, items: [...c.items, { id: novoId('c'), titulo, etiquetas: [], responsaveis: [], subtarefas: [], comentarios: [] }] } : c)))
        }
        onColumnAdd={(titulo) => mudarColunas((cs) => [...cs, { id: novoId('col'), title: titulo, items: [] }])}
        onColumnRename={(cid, titulo) => mudarColunas((cs) => cs.map((c) => (c.id === cid ? { ...c, title: titulo } : c)))}
        onColumnCollapse={(cid, recolhida) => mudarColunas((cs) => cs.map((c) => (c.id === cid ? { ...c, collapsed: recolhida } : c)))}
        onColumnDelete={async (cid) => {
          const col = colunas.find((c) => c.id === cid)!;
          const n = col.items.length;
          const ok = await confirmar.remove({
            title: t('paginas.kanban.textos.excluirAColunaTitulo', { titulo: col.title }),
            message: n ? t('paginas.kanban.textos.osV', { v: n === 1 ? 'cartão dela também será excluído' : `${n} cartões dela também serão excluídos` }) : t('paginas.kanban.textos.aColunaEstaVazia'),
            acceptLabel: tc('Excluir coluna'),
          });
          if (ok) mudarColunas((cs) => cs.filter((c) => c.id !== cid));
        }}
        columnActions={(c) => [{ id: 'limite', label: c.limit ? t('paginas.kanban.textos.tirarOLimiteLimite', { limite: c.limit }) : t('paginas.kanban.textos.limitarA3Cartoes'), icon: 'sliders-horizontal' }]}
        onColumnActionSelect={(acao, c) => {
          if (acao === 'limite') mudarColunas((cs) => cs.map((x) => (x.id === c.id ? { ...x, limit: x.limit ? undefined : 3 } : x)));
        }}
      />

      {aberto && (
        <DialogoCartao
          key={aberto.id ?? 'novo'}
          cartao={cartaoAberto}
          colunaInicial={aberto.coluna}
          colunas={colunas}
          aoFechar={() => setAberto(null)}
          aoSalvar={salvarCartao}
          aoExcluir={excluirCartao}
        />
      )}
    </div>
  );
}

/** O cartão do quadro, montado com os dados da demo (o funil de vendas usa o espaço `extra`). */
function CartaoQuadro({ cartao: c, alca, concluido, abrir }: { cartao: CartaoDemo; alca: ReactNode; concluido: boolean; abrir: () => void }) {
  const { t, tc } = useT();
  const feitas = c.subtarefas.filter((s) => s.feita).length;
  return (
    <KanbanCard
      title={tc(c.titulo)}
      description={tc(c.descricao)}
      cover={c.capa}
      tags={etiquetas(c.etiquetas)}
      priority={c.prioridade}
      dueDate={c.vencimento}
      done={concluido}
      subtasks={c.subtarefas.length ? { done: feitas, total: c.subtarefas.length } : undefined}
      attachments={c.anexos}
      comments={c.comentarios.length}
      assignees={pessoas(c.responsaveis)}
      handle={alca}
      onOpen={abrir}
      extra={
        c.negocio && (
          <div className="demo-negocio">
            <span>{c.negocio.empresa}</span>
            <strong>{formatarMoeda(c.negocio.valor)}</strong>
            <Progress value={c.negocio.chance} height="xs" color={c.negocio.chance >= 70 ? 'success' : 'primary'} label={t('paginas.kanban.textos.chanceDeFechar')} />
            <small>{t('paginas.kanban.textos.chanceDeChance', { chance: c.negocio.chance })}</small>
          </div>
        )
      }
    />
  );
}

function DialogoCartao({
  cartao,
  colunaInicial,
  colunas,
  aoFechar,
  aoSalvar,
  aoExcluir,
}: {
  cartao?: CartaoDemo;
  colunaInicial: string;
  colunas: ColunaDemo[];
  aoFechar: () => void;
  aoSalvar: (c: CartaoDemo, colunaId: string) => void;
  aoExcluir: (c: CartaoDemo) => void;
}) {
  const { t, idioma, tc } = useT();
  const [c, setC] = useState<CartaoDemo>(
    () => cartao ?? { id: novoId('c'), titulo: '', etiquetas: [], responsaveis: [], subtarefas: [], comentarios: [] },
  );
  const [coluna, setColuna] = useState(colunaInicial);
  const [novaSub, setNovaSub] = useState('');
  const [comentario, setComentario] = useState('');
  const [erro, setErro] = useState('');
  const mudar = (parcial: Partial<CartaoDemo>) => setC((x) => ({ ...x, ...parcial }));

  const salvar = () => {
    if (!c.titulo.trim()) return setErro(tc('Informe o título do cartão.'));
    aoSalvar({ ...c, titulo: c.titulo.trim() }, coluna);
  };
  const adicionarSub = () => {
    if (!novaSub.trim()) return;
    mudar({ subtarefas: [...c.subtarefas, { id: novoId('s'), texto: novaSub.trim(), feita: false }] });
    setNovaSub('');
  };
  const comentar = () => {
    if (!comentario.trim()) return;
    mudar({ comentarios: [...c.comentarios, { autor: 'ana', texto: comentario.trim(), quando: new Date() }] });
    setComentario('');
  };
  const feitas = c.subtarefas.filter((s) => s.feita).length;

  return (
    <Dialog
      open
      onClose={aoFechar}
      title={cartao ? t('paginas.kanban.textos.detalhesDoCartao') : t('paginas.kanban.textos.novoCartao')}
      subtitle={cartao ? t('paginas.kanban.textos.emTitulo', { titulo: colunas.find((x) => x.id === colunaInicial)?.title ?? '' }) : undefined}
      icon="square-kanban"
      size="large"
      fullScreenBelow="md"
      footer={
        <>
          {cartao && <Button label={t('paginas.kanban.textos.excluir')} icon="trash-2" appearance="text" severity="danger" className="demo-apps-rodape-esq" onClick={() => aoExcluir(cartao)} />}
          <Button label={t('paginas.kanban.textos.cancelar')} appearance="outline" severity="secondary" onClick={aoFechar} />
          <Button label={cartao ? t('paginas.kanban.textos.salvar') : t('paginas.kanban.textos.criarCartao')} icon="save" onClick={salvar} />
        </>
      }
    >
      <div className="demo-cartao-detalhe">
        <div className="demo-apps-form">
          <TextField label={t('paginas.kanban.textos.titulo')} required value={c.titulo} onChange={(v) => (mudar({ titulo: v }), setErro(''))} error={erro} autoFocus={!cartao} />
          <TextareaField label={t('paginas.kanban.textos.descricao')} placeholder={t('paginas.kanban.textos.adicioneUmaDescricao')} value={c.descricao ?? ''} onChange={(v) => mudar({ descricao: v || undefined })} rows={3} />

          <fieldset className="demo-apps-grupo">
            <legend>{t('paginas.kanban.textos.subtarefas')}{c.subtarefas.length > 0 && (
                <small>{t('paginas.kanban.textos.feitasDeN', { feitas, n: c.subtarefas.length })}</small>
              )}
            </legend>
            {c.subtarefas.length > 0 && <Progress value={feitas} max={c.subtarefas.length} height="xs" color={feitas === c.subtarefas.length ? 'success' : 'primary'} label={t('paginas.kanban.textos.subtarefasFeitas')} />}
            {c.subtarefas.map((s) => (
              <div key={s.id} className="demo-sub">
                <CheckboxField label={tc(s.texto)} value={s.feita} onChange={(v) => mudar({ subtarefas: c.subtarefas.map((x) => (x.id === s.id ? { ...x, feita: v } : x)) })} />
                <Button
                  icon="x"
                  appearance="text"
                  severity="secondary"
                  size="small"
                  aria-label={t('paginas.kanban.textos.removerASubtarefaTexto', { texto: s.texto })}
                  onClick={() => mudar({ subtarefas: c.subtarefas.filter((x) => x.id !== s.id) })}
                />
              </div>
            ))}
            <div className="demo-apps-linha">
              <TextField
                placeholder={t('paginas.kanban.textos.novaSubtarefa')}
                aria-label={t('paginas.kanban.textos.novaSubtarefa')}
                value={novaSub}
                onChange={setNovaSub}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    adicionarSub();
                  }
                }}
              />
              <Button label={t('paginas.kanban.textos.adicionar')} icon="plus" appearance="outline" severity="secondary" onClick={adicionarSub} disabled={!novaSub.trim()} />
            </div>
          </fieldset>

          <fieldset className="demo-apps-grupo">
            <legend>{t('paginas.kanban.textos.atividade')}</legend>
            {c.comentarios.length === 0 && <p className="demo-apps-nada">{t('paginas.kanban.textos.nenhumComentarioAinda')}</p>}
            <ul className="demo-comentarios">
              {c.comentarios.map((m, i) => (
                <li key={i}>
                  <AvatarGroup people={[pessoa(m.autor)]} size="1.75rem" label={t('paginas.kanban.textos.autor')} />
                  <div>
                    <strong>{tc(pessoa(m.autor).name)}</strong> <small>{relativeTime(m.quando, undefined, idioma)}</small>
                    <p>{tc(m.texto)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <TextareaField placeholder={t('paginas.kanban.textos.escrevaUmComentario')} aria-label={t('paginas.kanban.textos.comentario')} value={comentario} onChange={setComentario} rows={2} />
            <div>
              <Button label={t('paginas.kanban.textos.comentar')} icon="send" size="small" onClick={comentar} disabled={!comentario.trim()} />
            </div>
          </fieldset>
        </div>

        <aside className="demo-apps-form demo-cartao-lado" aria-label={t('paginas.kanban.textos.propriedadesDoCartao')}>
          <SelectField label={t('paginas.kanban.textos.coluna')} options={colunas.map((x) => ({ value: x.id, label: tc(x.title) }))} value={coluna} onChange={(v) => v && setColuna(v)} />
          <SelectField label={t('paginas.kanban.textos.prioridade')} options={OPCOES_PRIORIDADE} value={c.prioridade ?? null} onChange={(v) => mudar({ prioridade: v ?? undefined })} clearButton placeholder={t('paginas.kanban.textos.semPrioridade')} />
          <DateField label={t('paginas.kanban.textos.vencimento')} value={c.vencimento ?? ''} onChange={(v) => mudar({ vencimento: v || undefined })} />
          <div className="demo-apps-linha">
            <Button label={t('paginas.kanban.textos.hoje')} appearance="text" size="small" onClick={() => mudar({ vencimento: dia(0) })} />
            <Button label={t('paginas.kanban.textos.amanha')} appearance="text" size="small" onClick={() => mudar({ vencimento: dia(1) })} />
            <Button label={t('paginas.kanban.textos.em1Semana')} appearance="text" size="small" onClick={() => mudar({ vencimento: dia(7) })} />
          </div>
          <MultiSelectField label={t('paginas.kanban.textos.responsaveis')} options={OPCOES_PESSOAS} value={c.responsaveis} onChange={(v) => mudar({ responsaveis: v })} withSearch />
          <MultiSelectField label={t('paginas.kanban.textos.etiquetas')} options={OPCOES_ETIQUETAS} value={c.etiquetas} onChange={(v) => mudar({ etiquetas: v })} />
          <TextField
            label={t('paginas.kanban.textos.anexos')}
            type="number"
            min={0}
            value={String(c.anexos ?? 0)}
            onChange={(v) => mudar({ anexos: Number(v) || undefined })}
            tooltip={t('paginas.kanban.textos.naDemoSoA')}
          />
        </aside>
      </div>
    </Dialog>
  );
}
