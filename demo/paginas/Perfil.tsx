import { useState } from 'react';
import {
  Avatar,
  Button,
  PageHeader,
  AttachmentField,
  CpfField,
  EmailField,
  PasswordField,
  TextField,
  Card,
  Details,
  ChoiceGroup,
  Form,
  FormSection,
  Photo,
  Icon,
  Status,
  formatNumber,
  isCpf,
  isEmail,
  useToast,
  type Attachment,
  type FormMenuItem,
} from '../../src';
import { retrato } from './Bloco';
import type { ChaveTexto } from '../i18n/tipos';
import { useT, type TradutorDemo } from '../i18n/useT';
import { numeroNoIdioma } from '../i18n/formatos';

export interface DadosPerfil {
  nome: string;
  email: string;
  cpf: string;
  apelido: string;
  cargo: string;
  foto?: string;
  fotoVisivel: boolean;
  verificado: boolean;
}

export const PERFIL_INICIAL: DadosPerfil = {
  nome: 'Gabrielly Ribeiro da Silva',
  email: 'gabrielly.ribeiro@exemplo.com.br',
  cpf: '529.982.247-25',
  apelido: 'Gabi',
  cargo: 'Gerente comercial',
  foto: retrato('#1f5fe0', 'GR'),
  fotoVisivel: true,
  verificado: true,
};

const BRL = numeroNoIdioma({ style: 'currency', currency: 'BRL' });

const PEDIDOS_RECENTES = [
  { numero: 'PED-2026-0057', cliente: 'Mercado Bom Preço', total: 4870.4 },
  { numero: 'PED-2026-0054', cliente: 'Farmácia Vida Plena', total: 1239.9 },
  { numero: 'PED-2026-0049', cliente: 'Construtora Alicerce', total: 15320.0 },
];
const ATIVIDADES = (t: TradutorDemo['t']) => ([
  { icone: 'circle-check', texto: t('paginas.perfil.textos.confirmouOPagamentoDo'), tempo: t('paginas.perfil.textos.ha25Min') },
  { icone: 'user-plus', texto: t('paginas.perfil.textos.cadastrouOClientePapelaria'), tempo: t('paginas.perfil.textos.ha2H') },
  { icone: 'tag', texto: t('paginas.perfil.textos.aprovouDescontoDe5'), tempo: 'ontem' },
]);

// cada item do menu é um formulário próprio, com rota e Salvar independentes
const FORMULARIOS = [
  { id: 'editar', rota: '/perfil/editar', rotulo: 'Editar perfil', icone: 'user-pen' },
  { id: 'senha', rota: '/perfil/senha', rotulo: 'Editar senha', icone: 'lock' },
  { id: 'foto', rota: '/perfil/foto', rotulo: 'Editar foto', icone: 'image' },
] as const;

type IdFormulario = (typeof FORMULARIOS)[number]['id'];
/** O rótulo de cada formulário vem do dicionário (a lista acima guarda o id e a rota). */
const ROTULO_FORMULARIO: Record<IdFormulario, ChaveTexto> = {
  editar: 'paginas.perfil.textos.editarPerfil',
  senha: 'paginas.perfil.textos.editarSenha',
  foto: 'paginas.perfil.textos.editarFoto',
};

interface PaginaPerfilProps {
  rota: string;
  navegar: (r: string) => void;
  perfil: DadosPerfil;
  aoSalvar: (perfil: DadosPerfil) => void;
}

export function PaginaPerfil(props: PaginaPerfilProps) {
  const atual = FORMULARIOS.find((f) => f.rota === props.rota)?.id;
  // `key` reinicia o rascunho ao trocar de formulário
  return atual ? <EditarPerfil key={atual} atual={atual} {...props} /> : <VisualizarPerfil {...props} />;
}

/* ---------------- visualizar ---------------- */

function VisualizarPerfil({ navegar, perfil }: PaginaPerfilProps) {
  const { t, idioma, tc } = useT();
  const atendidos = 1248;
  return (
    <div className="demo-pilha">
      <PageHeader
        title={t('paginas.perfil.titulo')}
        breadcrumb
        icon="user"
        actions={<Button label={t('paginas.perfil.textos.editar')} icon="pencil" severity="warning" onClick={() => navegar('/perfil/editar')} />}
      />

      <div className="demo-perfil">
        <div className="demo-perfil-esq">
          <Card>
            <div className="demo-perfil-id">
              <div className="demo-perfil-foto">
                {perfil.foto ? <Photo name={tc(perfil.nome)} photos={perfil.foto} size="md" zoomable /> : <Avatar name={tc(perfil.nome)} tone="dark" size="7.5rem" />}
                <button type="button" className="demo-perfil-camera" aria-label={t('paginas.perfil.textos.editarFoto')} title={t('paginas.perfil.textos.editarFoto')} onClick={() => navegar('/perfil/foto')}>
                  <Icon icon="camera" />
                </button>
              </div>
              <div className="demo-perfil-nome">
                <h2>{tc(perfil.nome)}</h2>
                {perfil.verificado && <Status label={t('paginas.perfil.textos.verificado')} severity="success" icon="circle-check" />}
              </div>
              <span className="demo-perfil-cargo">{tc(perfil.cargo)}</span>
              <div className="demo-perfil-stat">
                <strong title={String(atendidos)}>{formatNumber(atendidos, { language: idioma })}</strong>
                <span>{t('paginas.perfil.textos.pedidosAtendidos')}</span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="demo-perfil-secao-titulo">
              <Icon icon="user" />{t('paginas.perfil.textos.sobreMim')}</div>
            <div className="demo-pilha-p">
              <Details label={t('paginas.perfil.textos.apelido')} value={perfil.apelido || tc('Não informado')} layout="row" />
              <Details label={t('paginas.perfil.textos.eMail')} value={perfil.email} layout="row" />
              <Details label={t('paginas.perfil.textos.cpf')} value={perfil.cpf || tc('Não informado')} layout="row" />
              <Details label={t('paginas.perfil.textos.fotoParaAEquipe')} value={perfil.fotoVisivel ? tc('Visível') : tc('Oculta')} layout="row" />
            </div>
          </Card>
        </div>

        <div className="demo-perfil-dir">
          <Card>
            <div className="demo-perfil-secao-titulo">
              <span style={{ color: 'var(--primary)', display: 'inline-flex' }}>
                <Icon icon="shopping-cart" />
              </span>{t('paginas.perfil.textos.meusUltimosPedidos')}</div>
            <ul className="demo-perfil-lista">
              {PEDIDOS_RECENTES.map((p) => (
                <li key={p.numero}>
                  <Icon icon="file" />
                  <span style={{ flex: 1 }}>
                    <a href="#/pedidos" className="demo-perfil-lista-tit">
                      {p.numero} — {p.cliente}
                    </a>
                  </span>
                  <span className="demo-perfil-lista-sub">{BRL.format(p.total)}</span>
                </li>
              ))}
            </ul>
            <div className="demo-perfil-mais">
              <Button label={t('paginas.perfil.textos.verMeus128Pedidos')} icon="list" severity="secondary" onClick={() => navegar('/pedidos')} />
            </div>
          </Card>

          <Card>
            <div className="demo-perfil-secao-titulo">
              <span style={{ color: 'var(--accent-ink)', display: 'inline-flex' }}>
                <Icon icon="history" />
              </span>{t('paginas.perfil.textos.atividadesRecentes')}</div>
            <ul className="demo-perfil-lista">
              {ATIVIDADES(t).map((a) => (
                <li key={a.texto}>
                  <Icon icon={a.icone} />
                  <span>
                    <span className="demo-perfil-lista-tit">{tc(a.texto)}</span>
                    <span className="demo-perfil-lista-sub">{a.tempo}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ---------------- editar (3 formulários com menu lateral) ---------------- */

function EditarPerfil({ atual, navegar, perfil, aoSalvar }: PaginaPerfilProps & { atual: IdFormulario }) {
  const { t, tc } = useT();
  const toast = useToast();
  const [salvando, setSalvando] = useState(false);
  const [dados, setDados] = useState({ nome: perfil.nome, email: perfil.email, cpf: perfil.cpf, apelido: perfil.apelido });
  const [senha, setSenha] = useState({ atual: '', nova: '', confirmar: '' });
  const [novaFoto, setNovaFoto] = useState<Attachment[]>([]);
  const [fotoVisivel, setFotoNoRanking] = useState(perfil.fotoVisivel ? 'sim' : 'nao');

  const menu: FormMenuItem[] = FORMULARIOS.map((f) => ({ id: f.id, label: t(ROTULO_FORMULARIO[f.id]), icon: f.icone, href: `#${f.rota}` }));

  // pendências do formulário aberto (os campos mostram as mensagens sozinhos)
  const pendencias = {
    editar: [!dados.nome.trim(), !isEmail(dados.email), !isCpf(dados.cpf), !dados.apelido.trim()].filter(Boolean).length,
    senha: [!senha.atual, senha.nova.length < 8, !senha.confirmar || senha.nova !== senha.confirmar].filter(Boolean).length,
    foto: 0,
  }[atual];

  const salvar = () => {
    if (pendencias) {
      toast.warning(t('paginas.perfil.textos.haCamposACorrigir'), t('paginas.perfil.textos.pendenciasCampoSA', { pendencias }));
      return;
    }
    setSalvando(true);
    setTimeout(() => {
      setSalvando(false);
      if (atual === 'editar') {
        aoSalvar({ ...perfil, ...dados });
        toast.success(t('paginas.perfil.textos.perfilAtualizado'));
      } else if (atual === 'senha') {
        setSenha({ atual: '', nova: '', confirmar: '' });
        toast.success(t('paginas.perfil.textos.senhaAlterada'), t('paginas.perfil.textos.useANovaSenha'));
      } else {
        aoSalvar({ ...perfil, foto: novaFoto[0]?.url ?? perfil.foto, fotoVisivel: fotoVisivel === 'sim' });
        setNovaFoto([]);
        toast.success(t('paginas.perfil.textos.fotoAtualizada'));
      }
    }, 900);
  };

  return (
    <Form
      title={t('paginas.perfil.titulo')}
      icon="user"
      breadcrumb={[{ label: t(ROTULO_FORMULARIO[atual]) }]}
      menu={menu}
      menuTitle={t('paginas.perfil.textos.configuracoes')}
      activeMenu={atual}
      onSave={salvar}
      onCancel={() => navegar('/perfil')}
      saving={salvando}
      actions={<Button label={t('paginas.perfil.textos.verPerfil')} icon="eye" severity="secondary" appearance="text" onClick={() => navegar('/perfil')} />}
    >
      {atual === 'editar' && (
        <FormSection legend={t('paginas.perfil.secoes.editarPerfil')} icon="user-pen">
          <TextField
            className="kl-col-2"
            label={t('paginas.perfil.textos.nome')}
            required
            placeholder={t('paginas.perfil.textos.nomeCompletoDoUsuario')}
            value={dados.nome}
            onChange={(nome) => setDados((d) => ({ ...d, nome }))}
          />
          <EmailField
            className="kl-col-2"
            label={t('paginas.perfil.textos.eMail')}
            required
            placeholder={t('paginas.perfil.textos.melhorEMailDo')}
            value={dados.email}
            onChange={(email) => setDados((d) => ({ ...d, email }))}
          />
          <CpfField className="kl-col-2" label={t('paginas.perfil.textos.cpf')} required value={dados.cpf} onChange={(cpf) => setDados((d) => ({ ...d, cpf }))} />
          <TextField
            className="kl-col-2"
            label={t('paginas.perfil.textos.apelido')}
            required
            placeholder={t('paginas.perfil.textos.comoPrefereSerChamado')}
            tooltip={t('paginas.perfil.textos.apareceParaAEquipe')}
            value={dados.apelido}
            onChange={(apelido) => setDados((d) => ({ ...d, apelido }))}
          />
        </FormSection>
      )}

      {atual === 'senha' && (
        <FormSection legend={t('paginas.perfil.secoes.alterarSenha')} icon="lock">
          <PasswordField
            className="kl-col-2"
            label={t('paginas.perfil.textos.senhaAtual')}
            required
            placeholder={t('paginas.perfil.textos.digiteSuaSenhaAtual')}
            value={senha.atual}
            onChange={(v) => setSenha((s) => ({ ...s, atual: v }))}
          />
          <div className="kl-col-2" />
          <PasswordField
            className="kl-col-2"
            label={t('paginas.perfil.textos.novaSenha')}
            required
            strength
            autoComplete="new-password"
            placeholder={t('paginas.perfil.textos.minimoDe8Caracteres')}
            value={senha.nova}
            onChange={(v) => setSenha((s) => ({ ...s, nova: v }))}
          />
          <PasswordField
            className="kl-col-2"
            label={t('paginas.perfil.textos.confirmarNovaSenha')}
            required
            autoComplete="new-password"
            placeholder={t('paginas.perfil.textos.repitaANovaSenha')}
            value={senha.confirmar}
            onChange={(v) => setSenha((s) => ({ ...s, confirmar: v }))}
            validate={(v) => (v === senha.nova ? '' : tc('As senhas não conferem'))}
          />
        </FormSection>
      )}

      {atual === 'foto' && (
        <>
          <FormSection legend={t('paginas.perfil.secoes.foto')} icon="image">
            <div className="demo-perfil-foto-atual">
              <Photo name={tc(perfil.nome)} photos={novaFoto[0]?.url ?? perfil.foto} size="md" />
              <span>{novaFoto.length ? tc('Pré-visualização') : tc('Foto atual')}</span>
            </div>
            <AttachmentField
              className="kl-col-3"
              label={t('paginas.perfil.textos.escolherNovaFoto')}
              tooltip={t('paginas.perfil.textos.jpgPngOuWebp')}
              accept="image/*"
              multiple={false}
              maxSize={2 * 1024 * 1024}
              value={novaFoto}
              onChange={setNovaFoto}
            />
          </FormSection>
          <FormSection legend={t('paginas.perfil.secoes.visibilidadeFoto')} icon="eye">
            <ChoiceGroup
              className="kl-col-full"
              appearance="radio"
              label={t('paginas.perfil.textos.mostrarMinhaFotoPara')}
              value={fotoVisivel}
              onChange={setFotoNoRanking}
              options={[
                { value: 'sim', label: t('paginas.perfil.textos.exibirParaAEquipe') },
                { value: 'nao', label: t('paginas.perfil.textos.naoExibir') },
              ]}
            />
          </FormSection>
        </>
      )}
    </Form>
  );
}
