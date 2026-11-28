import { useMemo, useState, type Key, type ReactNode } from 'react';
import type { ChaveTexto } from '../i18n/tipos';
import { useT, type TradutorDemo } from '../i18n/useT';
import {
  RowAction,
  Button,
  PageHeader,
  ChoiceGroup,
  Table,
  fieldValue,
  useConfirm,
  useToast,
  type Column,
  type Sort,
} from '../../src';
import {
  TABELA_CATEGORIAS,
  TABELA_PAGAMENTOS,
  TABELA_CIDADES,
  TABELA_ESTADOS,
  type Categoria,
  type FormaPagamento,
  type Cidade,
  type Estado,
} from './dados';
import { numeroNoIdioma } from '../i18n/formatos';

const NUM = numeroNoIdioma();

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="demo-bloco">
      <h2 className="demo-bloco-titulo">{titulo}</h2>
      <div className="demo-bloco-corpo">{children}</div>
    </section>
  );
}

interface ConfigTabela<T> {
  titulo: string;
  /** Título do cabeçalho da página no dicionário (demo/i18n). */
  chaveTitulo: ChaveTexto;
  icone: string;
  /** Nome do registro no singular, para mensagens. */
  item: string;
  registros: T[];
  colunas: Column<T>[];
  /** Texto que identifica o registro em toasts e confirmações. */
  descrever: (linha: T) => string;
  ordemInicial: string;
}

const PCT = numeroNoIdioma({ minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CATEGORIAS = (t: TradutorDemo['t'], tc: TradutorDemo['tc']): ConfigTabela<Categoria> => ({
  titulo: t('paginas.tabelas.textos.categorias'),
  chaveTitulo: 'paginas.categorias.titulo',
  icone: 'tags',
  item: 'categoria',
  registros: TABELA_CATEGORIAS,
  descrever: (c) => tc(c.nome),
  ordemInicial: 'nome',
  colunas: [
    { field: 'codigo', label: t('paginas.tabelas.textos.codigo'), sortable: true, width: '6rem' },
    { field: 'nome', label: t('paginas.tabelas.textos.categoria'), sortable: true, featured: true, format: (v) => tc(v as string) },
    { field: 'descricao', label: t('paginas.tabelas.textos.descricao'), format: (v) => tc(v as string) },
    { field: 'produtos', label: t('paginas.tabelas.textos.produtos'), sortable: true, align: 'right' },
    { field: 'ativa', label: t('paginas.tabelas.textos.situacao'), format: (v) => (v ? t('paginas.tabelas.textos.ativa') : t('paginas.tabelas.textos.inativa')), severity: (c) => (c.ativa ? 'success' : 'neutral') },
  ],
});

const PAGAMENTOS = (t: TradutorDemo['t'], tc: TradutorDemo['tc']): ConfigTabela<FormaPagamento> => ({
  titulo: t('paginas.tabelas.textos.formasDePagamento'),
  chaveTitulo: 'paginas.formasPagamento.titulo',
  icone: 'credit-card',
  item: t('paginas.tabelas.textos.formaDePagamento'),
  registros: TABELA_PAGAMENTOS,
  descrever: (f) => tc(f.nome),
  ordemInicial: 'nome',
  colunas: [
    { field: 'nome', label: t('paginas.tabelas.textos.formaDePagamento2'), sortable: true, featured: true, format: (v) => tc(v as string) },
    { field: 'tipo', label: t('paginas.tabelas.textos.tipo'), sortable: true, format: (v) => tc(v as string), severity: (f) => (f.tipo === 'À vista' ? 'success' : 'info') },
    { field: 'taxa', label: t('paginas.tabelas.textos.taxa'), sortable: true, align: 'right', format: (v) => `${PCT.format(v as number)}%` },
    { field: 'prazo', label: t('paginas.tabelas.textos.recebimento'), sortable: true, align: 'right', format: (v) => (v ? t('paginas.tabelas.textos.vDias', { v: v as number }) : t('paginas.tabelas.textos.naHora')) },
  ],
});

const ESTADOS = (t: TradutorDemo['t'], tc: TradutorDemo['tc']): ConfigTabela<Estado> => ({
  titulo: t('paginas.tabelas.textos.estados'),
  chaveTitulo: 'paginas.estados.titulo',
  icone: 'map',
  item: 'estado',
  registros: TABELA_ESTADOS,
  descrever: (e) => e.nome,
  ordemInicial: 'sigla',
  colunas: [
    { field: 'sigla', label: t('paginas.tabelas.textos.uf'), sortable: true, featured: true, align: 'center', width: '5rem' },
    { field: 'nome', label: t('paginas.tabelas.textos.nome'), sortable: true },
    { field: 'regiao', label: t('paginas.tabelas.textos.regiao'), sortable: true, format: (v) => tc(v as string) },
    { field: 'capital', label: t('paginas.tabelas.textos.capital'), sortable: true },
  ],
});

const CIDADES = (t: TradutorDemo['t']): ConfigTabela<Cidade> => ({
  titulo: t('paginas.tabelas.textos.cidades'),
  chaveTitulo: 'paginas.cidades.titulo',
  icone: 'map-pin',
  item: 'cidade',
  registros: TABELA_CIDADES,
  descrever: (c) => `${c.nome}/${c.uf}`,
  ordemInicial: 'nome',
  colunas: [
    { field: 'nome', label: t('paginas.tabelas.textos.cidade'), sortable: true, featured: true },
    { field: 'uf', label: t('paginas.tabelas.textos.uf'), sortable: true, align: 'center', width: '5rem' },
    { field: 'populacao', label: t('paginas.tabelas.textos.populacao'), sortable: true, align: 'right', format: (v) => NUM.format(v as number) },
    { field: 'capital', label: t('paginas.tabelas.textos.capital'), format: (v) => (v ? t('paginas.tabelas.textos.sim') : t('paginas.tabelas.textos.nao')), severity: (c) => (c.capital ? 'info' : 'neutral') },
  ],
});

function ExemplosTabela<T extends { id: number }>({ config }: { config: ConfigTabela<T> }) {
  const { t, tc } = useT();
  const toast = useToast();
  const confirmar = useConfirm();
  const [registros, setRegistros] = useState(config.registros);
  const [ordem, setOrdem] = useState<Sort | null>({ field: config.ordemInicial, direction: 'asc' });
  const [pagina, setPagina] = useState(1);
  const [tamanho, setTamanho] = useState(5);
  const [selUnica, setSelUnica] = useState<Key[]>([]);
  const [selMultipla, setSelMultipla] = useState<Key[]>([]);
  const [estado, setEstado] = useState('carregando');

  const ordenados = useMemo(() => {
    if (!ordem) return registros;
    return [...registros].sort((a, b) => {
      const va = fieldValue(a, ordem.field);
      const vb = fieldValue(b, ordem.field);
      const r = typeof va === 'string' ? va.localeCompare(String(vb), 'pt-BR') : Number(va) - Number(vb);
      return ordem.direction === 'asc' ? r : -r;
    });
  }, [registros, ordem]);

  const aoOrdenar = (campo: string) =>
    setOrdem((o) => (o?.field === campo ? { field: campo, direction: o.direction === 'asc' ? 'desc' : 'asc' } : { field: campo, direction: 'asc' }));

  const excluir = async (linha: T) => {
    const ok = await confirmar({
      title: t('paginas.tabelas.textos.excluirItem', { item: config.item }),
      message: t('paginas.tabelas.textos.valorSeraRemovidoDefinitivamente', { valor: config.descrever(linha) }),
      severity: 'danger',
      acceptLabel: tc('Excluir'),
      acceptIcon: 'trash-2',
    });
    if (!ok) return;
    setRegistros((l) => l.filter((x) => x.id !== linha.id));
    toast.success(t('paginas.tabelas.textos.registroExcluido'), config.descrever(linha));
  };

  const selecionado = registros.find((r) => r.id === selUnica[0]);

  return (
    <>
      <Bloco titulo={t('paginas.tabelas.secoes.listradaOrdenacaoPaginacaoE')}>
        <Table<T>
          label={tc(config.titulo)}
          rows={ordenados.slice((pagina - 1) * tamanho, pagina * tamanho)}
          columns={config.colunas}
          sort={ordem}
          onSort={aoOrdenar}
          actions={(l) => (
            <>
              <RowAction icon="pencil" label={t('paginas.tabelas.textos.editar')} severity="accent" onClick={() => toast.info(t('paginas.tabelas.textos.editar'), config.descrever(l))} />
              <RowAction icon="trash-2" label={t('paginas.tabelas.textos.excluir')} severity="danger" onClick={() => excluir(l)} />
            </>
          )}
          emptyActions={<Button label={t('paginas.tabelas.textos.restaurarRegistros')} severity="secondary" onClick={() => setRegistros(config.registros)} />}
          pagination={{
            total: ordenados.length,
            page: pagina,
            size: tamanho,
            optionsSize: [5, 10, 20],
            onPageChange: setPagina,
            onSizeChange: (t) => {
              setTamanho(t);
              setPagina(1);
            },
          }}
        />
      </Bloco>

      <Bloco titulo={t('paginas.tabelas.secoes.gradeSelecaoUnica')}>
        <Table<T>
          appearance="grid"
          label={t('paginas.tabelas.textos.tituloSelecaoUnica', { titulo: config.titulo })}
          rows={ordenados.slice(0, 5)}
          columns={config.colunas}
          selection="single"
          selected={selUnica}
          onSelectionChange={setSelUnica}
        />
        <span>{t('paginas.tabelas.textos.selecionado')}{selecionado ? config.descrever(selecionado) : 'nenhum'}</span>
      </Bloco>

      <Bloco titulo={t('paginas.tabelas.secoes.selecaoMultiplaELinha')}>
        <Table<T>
          label={t('paginas.tabelas.textos.tituloSelecaoMultipla', { titulo: config.titulo })}
          rows={ordenados.slice(0, 5)}
          columns={config.colunas}
          selection="multiple"
          selected={selMultipla}
          onSelectionChange={setSelMultipla}
        />
        <span>{t('paginas.tabelas.textos.nSelecionadoS', { n: selMultipla.length })}</span>
        <Table<T>
          label={t('paginas.tabelas.textos.tituloLinhaClicavel', { titulo: config.titulo })}
          rows={ordenados.slice(0, 3)}
          columns={config.colunas}
          onRowClick={(l) => toast.info(t('paginas.tabelas.textos.linhaClicada'), config.descrever(l))}
        />
      </Bloco>

      <Bloco titulo={t('paginas.tabelas.secoes.estados')}>
        <ChoiceGroup
          label={t('paginas.tabelas.textos.estadoDaTabela')}
          value={estado}
          onChange={setEstado}
          options={[
            { value: 'carregando', label: t('paginas.tabelas.textos.carregando') },
            { value: 'atualizando', label: t('paginas.tabelas.textos.atualizando') },
            { value: 'erro', label: t('paginas.tabelas.textos.erro') },
            { value: 'vazio', label: t('paginas.tabelas.textos.vazio') },
          ]}
        />
        <Table<T>
          label={`${tc(config.titulo)} (${estado})`}
          rows={estado === 'vazio' ? [] : ordenados.slice(0, 5)}
          columns={config.colunas}
          loading={estado === 'carregando'}
          refreshing={estado === 'atualizando'}
          error={estado === 'erro'}
          onReload={() => setEstado('atualizando')}
          emptyTitle={t('paginas.tabelas.textos.nenhumRegistroCadastrado')}
          emptyDescription={t('paginas.tabelas.textos.cadastreOPrimeiroRegistro')}
          emptyActions={<Button label={t('paginas.tabelas.textos.cadastrar')} icon="plus" onClick={() => toast.info(t('paginas.tabelas.textos.cadastrar'))} />}
        />
      </Bloco>
    </>
  );
}

export function PaginaTabelas({ tabela }: { tabela: string }) {
  const toast = useToast();
  const { t, tc } = useT();
  const config = { categorias: CATEGORIAS(t, tc), pagamentos: PAGAMENTOS(t, tc), estados: ESTADOS(t, tc), cidades: CIDADES(t) }[tabela] ?? CATEGORIAS(t, tc);

  return (
    <div className="demo-pilha">
      <PageHeader
        title={t(config.chaveTitulo)}
        breadcrumb
        icon={config.icone}
        actions={<Button label={t('paginas.tabelas.textos.adicionar')} icon="plus" onClick={() => toast.info(t('paginas.tabelas.textos.adicionarItem', { item: config.item }))} />}
      />
      {/* `key` reinicia o estado ao trocar de tabela. */}
      <ExemplosTabela key={tabela} config={config as unknown as ConfigTabela<{ id: number }>} />
    </div>
  );
}
