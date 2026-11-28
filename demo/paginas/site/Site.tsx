import { useEffect, useState, type ReactNode } from 'react';
import { Zap } from 'lucide-react';
import {
  Tab,
  Tabs,
  Accordion,
  Alert,
  Avatar,
  Badge,
  Button,
  SectionHeader,
  EmailField,
  SearchInput,
  SelectField,
  PhoneField,
  TextareaField,
  TextField,
  Card,
  ContentCard,
  TestimonialCard,
  PricingCard,
  FeatureCard,
  ArticleContent,
  HeroSection,
  SiteShell,
  CtaBanner,
  StatsBar,
  PillFilter,
  AccordionItem,
  NumberedList,
  Newsletter,
  Pagination,
  SiteFooter,
  SiteSection,
  TableOfContents,
  Breadcrumb,
  EmptyState,
} from '../../../src';
import { AtendimentoSite } from './AtendimentoSite';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

/*
 * Páginas modelo de site institucional genérico (EstruturaSite), com os textos
 * de exemplo do modelo: troque "Sua Marca" e os textos pelos da empresa.
 * Dados fixos, para o teste visual.
 */

const MARCA = 'Sua Marca';

/** Marca do modelo: quadrado marinho, losango azul e ponto laranja (SVG, sem arquivo). */
const LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><defs><clipPath id="m"><rect width="36" height="36" rx="10"/></clipPath></defs><g clip-path="url(#m)"><rect width="36" height="36" fill="#0b1a36"/><rect x="18" y="18" width="22" height="22" rx="6" fill="#1f5fe0" transform="rotate(45 29 29)"/></g><circle cx="18" cy="18" r="5" fill="#ff9a2e"/></svg>',
)}`;

const NAV = (t: TradutorDemo['t']) => ([
  { label: t('paginas.site.textos.home'), route: '/site' },
  { label: t('paginas.site.textos.sobre'), route: '/site/sobre' },
  { label: t('paginas.site.textos.servicos'), route: '/site/servicos' },
  { label: t('paginas.site.textos.blog'), route: '/site/blog' },
  { label: t('paginas.site.textos.contato'), route: '/site/contato' },
]);

interface Post {
  cat: string;
  titulo: string;
  data: string;
}

const POSTS = (t: TradutorDemo['t']): Post[] => ((
  [
    [t('paginas.site.textos.guias'), t('paginas.site.textos.comoDarOPrimeiro'), '05/11/2026'],
    [t('paginas.site.textos.novidades'), t('paginas.site.textos.oQueMudouNa'), '03/11/2026'],
    [t('paginas.site.textos.dicas'), t('paginas.site.textos.seteDicasSimples'), '30/10/2026'],
    [t('paginas.site.textos.cases'), t('paginas.site.textos.comoUmClienteReduziu'), '27/10/2026'],
    [t('paginas.site.textos.guias'), t('paginas.site.textos.checklistCompletoAntesDe'), '22/10/2026'],
    [t('paginas.site.textos.dicas'), t('paginas.site.textos.errosComunsEComo'), '18/10/2026'],
    [t('paginas.site.textos.novidades'), t('paginas.site.textos.novosCanaisDeAtendimento'), '14/10/2026'],
    [t('paginas.site.textos.cases'), t('paginas.site.textos.dePlanilhasAResultados'), '09/10/2026'],
    [t('paginas.site.textos.guias'), t('paginas.site.textos.comoEscolherOPlano'), '03/10/2026'],
    [t('paginas.site.textos.dicas'), t('paginas.site.textos.organizeASemanaEm'), '29/09/2026'],
    [t('paginas.site.textos.novidades'), t('paginas.site.textos.agendaDeEventosDo'), '24/09/2026'],
    [t('paginas.site.textos.cases'), t('paginas.site.textos.atendimentoMaisRapidoCom'), '19/09/2026'],
  ] as const
).map(([cat, titulo, data]) => ({ cat, titulo, data })));

/** Área de imagem do modelo (listrada, com legenda), para trocar pela foto de verdade. */
function Imagem({ legenda, proporcao, className }: { legenda?: string; proporcao?: string; className?: string }) {
  return (
    <div className={`demo-site-img ${className ?? ''}`} style={proporcao ? { aspectRatio: proporcao } : undefined} aria-hidden="true">
      {legenda}
    </div>
  );
}

/** Link interno da demo (rotas em `#hash`, para o Ctrl+clique abrir a página certa). */
function LinkDemo({ rota, children }: { rota: string; children: ReactNode }) {
  return (
    <a className="demo-site-link" href={`#${rota}`}>
      {children}
    </a>
  );
}

export function PaginaSite({ rota, navegar }: { rota: string; navegar: (rota: string) => void }) {
  const { t, tc } = useT();
  // página nova começa do topo (o site rola a janela, não um painel)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [rota]);
  const paginas: Record<string, ReactNode> = {
    '/site/inicio-claro': <Home navegar={navegar} faixa="light" />,
    '/site/sobre': <Sobre />,
    '/site/servicos': <Servicos navegar={navegar} />,
    '/site/blog': <Blog />,
    '/site/blog/post': <PostCompleto />,
    '/site/blog/post-lateral': <PostComLateral />,
    '/site/contato': <Contato />,
    '/site/termos': <Termos />,
    '/site/privacidade': <Privacidade />,
    '/site/cookies': <Cookies />,
  };

  return (
    <SiteShell
      brand={{ name: MARCA, href: '/site', logo: LOGO }}
      nav={NAV(t)}
      currentRoute={rota}
      // rotas da demo ficam no #hash: o link de verdade aponta para "#/site/…"
      renderLink={(p) => (
        <a href={`#${p.href}`} className={p.className} onClick={p.onClick} aria-current={p['aria-current']}>
          {p.children}
        </a>
      )}
      warning={
        <>
          <b>{tc('Novidade:')}</b> {tc('conheça a nova versão do nosso serviço.')} <a href="#/site/blog">{tc('Saiba mais →')}</a>
        </>
      }
      sidebarNotice={
        <>
          <span>(11) 0000-0000</span>
          <span>{t('paginas.site.textos.contatoSuamarcaCom')}</span>
        </>
      }
      actions={
        <>
          <Button label={t('paginas.site.textos.entrar')} severity="secondary" appearance="outline" onClick={() => navegar('/login')} />
          <Button label={t('paginas.site.textos.faleConosco')} onClick={() => navegar('/site/contato')} />
        </>
      }
      footer={
        <SiteFooter
          name={tc(MARCA)}
          description={t('paginas.site.textos.umaFraseQueResume')}
          extra={<Newsletter appearance="row" buttonLabel={t('paginas.site.textos.assinar')} onSubscribe={() => undefined} />}
          columns={[
            { title: t('paginas.site.textos.navegacao'), links: NAV(t) },
            {
              title: t('paginas.site.textos.legal'),
              links: [
                { label: t('paginas.site.textos.termosDeUso'), route: '/site/termos' },
                { label: t('paginas.site.textos.politicaDePrivacidade'), route: '/site/privacidade' },
                { label: t('paginas.site.textos.cookies'), route: '/site/cookies' },
              ],
            },
          ]}
          copyright={`© 2026 ${tc(MARCA)}. Todos os direitos reservados.`}
          social={[
            { label: t('paginas.site.textos.instagram'), route: '/site' },
            { label: t('paginas.site.textos.linkedin'), route: '/site' },
            { label: t('paginas.site.textos.youtube'), route: '/site' },
          ]}
        />
      }
    >
      {paginas[rota] ?? <Home navegar={navegar} faixa="dark" />}
      <AtendimentoSite navegar={navegar} />
    </SiteShell>
  );
}

/* ---------------- Home ---------------- */

const TITULO_HOME = (t: TradutorDemo['t']) => (t('paginas.site.textos.umaFraseForteQue'));
const TEXTO_HOME = (t: TradutorDemo['t']) => (t('paginas.site.textos.umParagrafoCurtoExplicando'));

const DIFERENCIAIS = (t: TradutorDemo['t']) => ([
  { icone: <Zap />, titulo: t('paginas.site.textos.rapidoDeComecar'), texto: t('paginas.site.textos.expliqueEmUmaFrase') },
  { icone: 'shield', titulo: t('paginas.site.textos.seguroEConfiavel'), texto: t('paginas.site.textos.faleDeGarantiasCertificacoes') },
  { icone: 'chart-line', titulo: t('paginas.site.textos.resultadosMedidos'), texto: t('paginas.site.textos.mostreComoOCliente') },
  { icone: 'users', titulo: t('paginas.site.textos.equipeEspecializada'), texto: t('paginas.site.textos.destaqueAExperienciaDas') },
  { icone: 'clock', titulo: t('paginas.site.textos.atendimentoAgil'), texto: t('paginas.site.textos.prazosDeRespostaE') },
  { icone: 'message-square', titulo: t('paginas.site.textos.suporteHumano'), texto: t('paginas.site.textos.canaisDeContatoE') },
] as const);

const FAQ = (t: TradutorDemo['t']) => ([
  [t('paginas.site.textos.comoFuncionaOAtendimento'), t('paginas.site.textos.expliqueAquiOPasso')],
  [t('paginas.site.textos.quaisSaoAsFormas'), t('paginas.site.textos.listeAsFormasAceitas')],
  [t('paginas.site.textos.possoCancelarQuandoQuiser'), t('paginas.site.textos.descrevaAPoliticaDe')],
  [t('paginas.site.textos.vocesAtendemEmTodo'), t('paginas.site.textos.informeAAreaDe')],
]);

function Home({ navegar, faixa }: { navegar: (rota: string) => void; faixa: 'dark' | 'light' }) {
  const { t, tc } = useT();
  const botoes = (
    <div className="demo-linha">
      <Button label={t('paginas.site.textos.comecarAgora')} size="large" severity={faixa === 'dark' ? 'accent' : 'primary'} onClick={() => navegar('/site/contato')} />
      <Button label={t('paginas.site.textos.verServicos')} size="large" severity="secondary" appearance="outline" onClick={() => navegar('/site/servicos')} />
    </div>
  );
  return (
    <>
      {faixa === 'dark' ? (
        <HeroSection
          eyebrowBadge={t('paginas.site.textos.seuSloganOuNovidade')}
          title={TITULO_HOME(t)}
          highlight={tc("negócio")}
          description={TEXTO_HOME(t)}
          aside={
            <div className="demo-site-hero-midia">
              <div className="demo-site-hero-fundo" aria-hidden="true" />
              <Imagem legenda={t('paginas.site.textos.imagemPrincipalMockupDo')} proporcao="5 / 4" className="demo-site-img--escura" />
              <div className="demo-site-hero-selo">
                <span className="demo-site-hero-selo-ic" aria-hidden="true">
                  ✓
                </span>
                <span>{rico(t('paginas.site.textos.destaqueRapido'))}<span>{t('paginas.site.textos.umDiferencialEmUma')}</span>
                </span>
              </div>
            </div>
          }
        >
          {botoes}
          <StatsBar
            appearance="simple"
            label={t('paginas.site.textos.numerosDaEmpresa')}
            items={[
              { value: '+1.200', label: t('paginas.site.textos.clientesAtendidos') },
              { value: '4,9/5', label: t('paginas.site.textos.avaliacaoMedia') },
              { value: tc('10 anos'), label: t('paginas.site.textos.deMercado') },
            ]}
          />
        </HeroSection>
      ) : (
        <HeroSection
          appearance="light"
          eyebrowBadge={t('paginas.site.textos.seuSloganOuNovidade')}
          title={TITULO_HOME(t)}
          highlight={tc("negócio")}
          description={TEXTO_HOME(t)}
          media={<Imagem legenda={t('paginas.site.textos.imagemPrincipalMockupDo')} proporcao="16 / 7" />}
        >
          {botoes}
        </HeroSection>
      )}

      <SiteSection spacing="compact" label={t('paginas.site.textos.clientes')}>
        <div className="demo-site-logos">
          <span>{t('paginas.site.textos.quemJaConfiaNa')}</span>
          <ul>
            {['LOGO 1', 'LOGO 2', 'LOGO 3', 'LOGO 4', 'LOGO 5', 'LOGO 6'].map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </SiteSection>

      <SiteSection label={t('paginas.site.textos.diferenciais')}>
        <SectionHeader
          eyebrow={t('paginas.site.textos.diferenciais')}
          title={t('paginas.site.textos.porQueEscolherA', { MARCA })}
          description={t('paginas.site.textos.listeOsPrincipaisBeneficios')}
        />
        <div className="demo-site-grade demo-site-grade--300">
          {DIFERENCIAIS(t).map((d) => (
            <FeatureCard key={d.titulo} icon={d.icone} title={tc(d.titulo)}>
              {tc(d.texto)}
            </FeatureCard>
          ))}
        </div>
      </SiteSection>

      <SiteSection label={t('paginas.site.textos.comoFunciona')}>
        <div className="demo-site-dividido">
          <Imagem legenda={t('paginas.site.textos.fotoDaEquipeAmbiente')} proporcao="4 / 3" />
          <div className="demo-pilha">
            <SectionHeader eyebrow={t('paginas.site.textos.comoFunciona')} title={t('paginas.site.textos.doPrimeiroContatoAo')} />
            <NumberedList
              label={t('paginas.site.textos.passos')}
              items={[
                { title: t('paginas.site.textos.contatoInicial'), description: t('paginas.site.textos.oClienteContaO') },
                { title: t('paginas.site.textos.propostaSobMedida'), description: t('paginas.site.textos.voceApresentaASolucao') },
                { title: t('paginas.site.textos.entregaEAcompanhamento'), description: t('paginas.site.textos.oTrabalhoERealizado') },
              ]}
            />
          </div>
        </div>
      </SiteSection>

      <SiteSection spacing="compact" label={t('paginas.site.textos.numeros')}>
        <StatsBar
          label={t('paginas.site.textos.numerosDaEmpresa')}
          items={[
            { value: '1.200', suffix: '+', label: t('paginas.site.textos.clientesAtendidos') },
            { value: '98', suffix: '%', label: t('paginas.site.textos.deSatisfacao') },
            { value: '24', suffix: 'h', label: t('paginas.site.textos.paraPrimeiraResposta') },
            { value: '10', label: t('paginas.site.textos.anosDeExperiencia') },
          ]}
        />
      </SiteSection>

      <SiteSection label={t('paginas.site.textos.depoimentos')}>
        <SectionHeader eyebrow={t('paginas.site.textos.depoimentos')} title={t('paginas.site.textos.oQueDizemOs')} />
        <div className="demo-site-grade demo-site-grade--320">
          <TestimonialCard text={t('paginas.site.textos.espacoParaUmDepoimento')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} />
          <TestimonialCard text={t('paginas.site.textos.outroDepoimentoCurtoDestacando')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} />
          <TestimonialCard text={t('paginas.site.textos.umTerceiroDepoimentoReforcando')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} rating={4} />
        </div>
      </SiteSection>

      <SiteSection label={t('paginas.site.textos.blog')}>
        <SectionHeader eyebrow={t('paginas.site.textos.blog')} title={t('paginas.site.textos.conteudosRecentes')} action={<LinkDemo rota="/site/blog">{t('paginas.site.textos.verTodos')}</LinkDemo>} />
        <div className="demo-site-grade demo-site-grade--300">
          {POSTS(t).slice(0, 3).map((p) => (
            <ContentCard
              key={p.titulo}
              href="/site/blog/post"
              media={<Imagem legenda={t('paginas.site.textos.imagemDoPost')} />}
              tags={
                <>
                  <Badge color="primary" appearance="soft" format="pill" label={p.cat} />
                  <span>{p.data}</span>
                </>
              }
              title={tc(p.titulo)}
            />
          ))}
        </div>
      </SiteSection>

      <SiteSection width="narrow" label={t('paginas.site.textos.perguntasFrequentes')}>
        <SectionHeader eyebrow={t('paginas.site.textos.duvidas')} title={t('paginas.site.textos.perguntasFrequentes')} align="center" />
        <Accordion icon="more" defaultOpenItems={['0']}>
          {FAQ(t).map(([p, r], i) => (
            <AccordionItem key={p} value={String(i)} title={p}>
              {r}
            </AccordionItem>
          ))}
        </Accordion>
      </SiteSection>

      <SiteSection spacing="wide" label={t('paginas.site.textos.contato')}>
        <CtaBanner
          title={t('paginas.site.textos.prontoParaComecarFale')}
          description={t('paginas.site.textos.umaLinhaDeReforco')}
          actions={
            <>
              <Button label={t('paginas.site.textos.solicitarContato')} size="large" severity="accent" onClick={() => navegar('/site/contato')} />
              <Button label={t('paginas.site.textos.verPlanos')} size="large" appearance="outline" onClick={() => navegar('/site/servicos')} />
            </>
          }
        />
      </SiteSection>
    </>
  );
}

/* ---------------- Sobre ---------------- */

function CabecalhoPaginaSite({ atual, titulo, descricao }: { atual: string; titulo: string; descricao?: string }) {
  const { t } = useT();
  return (
    <SiteSection background="surface" label={atual}>
      <Breadcrumb items={[{ label: t('paginas.site.textos.home'), route: '/site', icon: 'house' }, { label: atual }]} />
      <SectionHeader level={1} size="page" title={titulo} description={descricao} />
    </SiteSection>
  );
}

function Sobre() {
  const { t, tc } = useT();
  return (
    <>
      <CabecalhoPaginaSite
        atual={t('paginas.site.textos.sobre')}
        titulo={t('paginas.site.textos.umaFraseSobreA', { MARCA })}
        descricao={t('paginas.site.textos.conteEmPoucasLinhas')}
      />
      <SiteSection label={t('paginas.site.textos.nossaHistoria')}>
        <div className="demo-site-dividido">
          <div className="demo-site-texto">
            <h2>{t('paginas.site.textos.nossaHistoria')}</h2>
            <p>{t('paginas.site.textos.esteBlocoEPara')}</p>
            <p>{t('paginas.site.textos.umSegundoParagrafoPode')}</p>
            <StatsBar
              appearance="cards"
              label={t('paginas.site.textos.aEmpresaEmNumeros')}
              items={[
                { value: '10', label: t('paginas.site.textos.anos') },
                { value: '1.200', suffix: '+', label: t('paginas.site.textos.clientes2') },
                { value: '25', label: t('paginas.site.textos.pessoas') },
              ]}
            />
          </div>
          <Imagem legenda={t('paginas.site.textos.fotoInstitucional')} proporcao="1" />
        </div>
      </SiteSection>
      <SiteSection spacing="compact" label={t('paginas.site.textos.nossosValores')}>
        <SectionHeader title={t('paginas.site.textos.nossosValores')} />
        <div className="demo-site-grade demo-site-grade--260">
          {[
            [tc('Transparência'), tc('Comunicação clara em todas as etapas.')],
            [tc('Qualidade'), tc('Cuidado com cada detalhe da entrega.')],
            [tc('Proximidade'), tc('Atendimento humano e acessível.')],
            [tc('Evolução'), tc('Melhoria contínua do que fazemos.')],
          ].map(([t, d], i) => (
            <FeatureCard key={t} number={String(i + 1).padStart(2, '0')} title={t}>
              {d}
            </FeatureCard>
          ))}
        </div>
      </SiteSection>
      <SiteSection spacing="wide" label={t('paginas.site.textos.equipe')}>
        <SectionHeader title={t('paginas.site.textos.equipe')} />
        <div className="demo-site-grade demo-site-grade--220">
          {[tc('Fundador(a)'), tc('Diretor(a) de Operações'), tc('Atendimento'), tc('Marketing')].map((cargo) => (
            <ContentCard key={cargo} className="demo-site-pessoa" media={<Imagem legenda={t('paginas.site.textos.foto')} />} title={t('paginas.site.textos.nomeSobrenome')} summary={cargo} />
          ))}
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Serviços e planos ---------------- */

const PLANOS = (t: TradutorDemo['t']) => ([
  { nome: t('paginas.site.textos.basico'), descricao: t('paginas.site.textos.paraQuemEstaComecando'), mensal: '49', anual: '39', itens: [t('paginas.site.textos.recursoEssencial1'), t('paginas.site.textos.recursoEssencial2'), t('paginas.site.textos.suportePorEMail'), t('paginas.site.textos.umUsuario')] },
  {
    nome: t('paginas.site.textos.profissional'),
    descricao: t('paginas.site.textos.paraNegociosEmCrescimento'),
    mensal: '99',
    anual: '79',
    itens: [t('paginas.site.textos.tudoDoBasico'), t('paginas.site.textos.recursoAvancado1'), t('paginas.site.textos.recursoAvancado2'), t('paginas.site.textos.suportePrioritario'), t('paginas.site.textos.ate5Usuarios')],
    destaque: true,
  },
  { nome: t('paginas.site.textos.empresa'), descricao: t('paginas.site.textos.paraEquipesMaiores'), mensal: '199', anual: '159', itens: [t('paginas.site.textos.tudoDoProfissional'), t('paginas.site.textos.integracoesPersonalizadas'), t('paginas.site.textos.gerenteDeConta'), t('paginas.site.textos.usuariosIlimitados')] },
]);

function Servicos({ navegar }: { navegar: (rota: string) => void }) {
  const { t, tc } = useT();
  const [cobranca, setCobranca] = useState('mensal');
  const anual = cobranca === 'anual';
  return (
    <>
      <HeroSection
        top={<Breadcrumb items={[{ label: t('paginas.site.textos.home'), route: '/site', icon: 'house' }, { label: t('paginas.site.textos.servicos') }]} />}
        title={t('paginas.site.textos.servicosEPlanosPara')}
        description={t('paginas.site.textos.apresenteOQueVoce')}
      />
      <SiteSection label={t('paginas.site.textos.servicos')}>
        <div className="demo-site-grade demo-site-grade--340">
          {(
            [
              ['package', tc('Serviço ou produto 1')],
              ['pencil', tc('Serviço ou produto 2')],
              ['chart-line', tc('Serviço ou produto 3')],
              ['message-square', tc('Serviço ou produto 4')],
            ] as const
          ).map(([icone, titulo]) => (
            <FeatureCard key={titulo} format="horizontal" icon={icone} title={titulo} action={<LinkDemo rota="/site/contato">{t('paginas.site.textos.saibaMais')}</LinkDemo>}>{t('paginas.site.textos.descricaoCurtaDoQue')}</FeatureCard>
          ))}
        </div>
      </SiteSection>
      <SiteSection spacing="wide" label={t('paginas.site.textos.planos')}>
        <SectionHeader title={t('paginas.site.textos.planos')} description={t('paginas.site.textos.escolhaOQueFaz')} align="center" />
        <div className="demo-site-centro">
          <Tabs variant="segmented" active={cobranca} onChange={setCobranca} label={t('paginas.site.textos.cobranca')}>
            <Tab value="mensal" label={t('paginas.site.textos.mensal')} />
            <Tab value="anual" label={t('paginas.site.textos.anual20')} />
          </Tabs>
        </div>
        <div className="demo-site-grade demo-site-grade--300 demo-site-planos">
          {PLANOS(t).map((p) => (
            <PricingCard
              key={p.nome}
              name={tc(p.nome)}
              description={tc(p.descricao)}
              price={anual ? p.anual : p.mensal}
              period={anual ? '/mês, cobrado anual' : '/mês'}
              items={p.itens}
              featured={p.destaque}
              action={
                <Button
                  label={t('paginas.site.textos.assinarNome', { nome: p.nome })}
                  block
                  size="large"
                  severity={p.destaque ? 'accent' : 'secondary'}
                  appearance={p.destaque ? 'solid' : 'outline'}
                  onClick={() => navegar('/site/contato')}
                />
              }
            />
          ))}
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Blog ---------------- */

const POR_PAGINA = 6;

function Blog() {
  const { t, tc } = useT();
  const [termo, setTermo] = useState('');
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('Todos');
  const [pagina, setPagina] = useState(1);
  const filtrados = POSTS(t).slice(1).filter((p) => (cat === 'Todos' || p.cat === cat) && (!busca || p.titulo.toLowerCase().includes(busca.toLowerCase())));
  const visiveis = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  return (
    <>
      <SiteSection background="surface" label={t('paginas.site.textos.filtrosDoBlog')}>
        <Breadcrumb items={[{ label: t('paginas.site.textos.home'), route: '/site', icon: 'house' }, { label: t('paginas.site.textos.blog') }]} />
        <SectionHeader
          level={1}
          size="page"
          title={t('paginas.site.textos.blog')}
          action={
            <SearchInput
              value={termo}
              onChange={setTermo}
              onSearch={(t) => {
                setBusca(t);
                setPagina(1);
              }}
              placeholder={t('paginas.site.textos.pesquisarNoBlog')}
            />
          }
        />
        <PillFilter
          label={t('paginas.site.textos.categoria')}
          layout="scroll"
          value={cat}
          onChange={(c) => {
            setCat(c);
            setPagina(1);
          }}
          options={[tc('Todos'), tc('Guias'), tc('Dicas'), tc('Novidades'), tc('Cases')].map((c) => ({ value: c, label: c }))}
        />
      </SiteSection>
      <SiteSection spacing="wide" label={t('paginas.site.textos.posts')}>
        <div className="demo-site-lista-lateral">
          <div className="demo-pilha">
            <ContentCard
              format="horizontal"
              level={2}
              href="/site/blog/post-lateral"
              media={<Imagem legenda={t('paginas.site.textos.imagemEmDestaque')} />}
              tags={
                <>
                  <Badge color="accent" format="pill" label={t('paginas.site.textos.destaque')} />
                  <Badge color="primary" appearance="soft" format="pill" label={POSTS(t)[0].cat} />
                </>
              }
              title={t('paginas.site.textos.tituloDoPostEm')}
              summary={t('paginas.site.textos.resumoDoConteudoEm')}
              footer={tc("Nome do autor · 05/11/2026 · 6 min de leitura")}
            />
            {visiveis.length ? (
              <div className="demo-site-grade demo-site-grade--260">
                {visiveis.map((p) => (
                  <ContentCard
                    key={p.titulo}
                    href="/site/blog/post"
                    media={<Imagem />}
                    tags={
                      <>
                        <span className="demo-site-cat-tx">{p.cat}</span>
                        <span>{p.data}</span>
                      </>
                    }
                    title={tc(p.titulo)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title={t('paginas.site.textos.nenhumPostNestaCategoria')} icon="file-text" />
            )}
            {filtrados.length > POR_PAGINA && <Pagination total={filtrados.length} page={pagina} size={POR_PAGINA} onPageChange={setPagina} />}
          </div>
          <LateralBlog />
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Post (sem e com coluna lateral) ---------------- */

const TRILHA_POST = (t: TradutorDemo['t']) => ([{ label: t('paginas.site.textos.home'), route: '/site', icon: 'house' as const }, { label: t('paginas.site.textos.blog'), route: '/site/blog' }, { label: t('paginas.site.textos.guias') }]);

function CabecalhoPost() {
  const { t, tc } = useT();
  return (
    <>
      <Breadcrumb items={TRILHA_POST(t)} />
      <SectionHeader level={1} size="page" title={t('paginas.site.textos.tituloDoPostEm')} description={t('paginas.site.textos.linhaFinaQueResume')} />
      <div className="demo-site-autor">
        <Avatar name={tc("Nome do Autor")} size="2.5rem" />
        <span>{rico(t('paginas.site.textos.nomeDoAutor'))}<span>{t('paginas.site.textos.t051120266')}</span>
        </span>
      </div>
    </>
  );
}

function TextoPost({ className }: { className?: string }) {
  const { t, tc } = useT();
  return (
    <ArticleContent className={className}>
      <p>{t('paginas.site.textos.primeiroParagrafoDoArtigo')}</p>
      <h2>{t('paginas.site.textos.umSubtituloParaOrganizar')}</h2>
      <p>{t('paginas.site.textos.textoCorridoCom')}<a href="#/site/blog">{t('paginas.site.textos.links')}</a>{rico(t('paginas.site.textos.negritoEListasO'))}</p>
      <ul>
        <li>{t('paginas.site.textos.itemDeListaCom')}</li>
        <li>{t('paginas.site.textos.outroItemCurto')}</li>
        <li>{t('paginas.site.textos.umTerceiroItemPara')}</li>
      </ul>
      <blockquote>{t('paginas.site.textos.umaCitacaoOuDestaque')}</blockquote>
      <p>{t('paginas.site.textos.paragrafoDeConclusaoCom')}</p>
      <div className="demo-site-tags">
        {['guia', 'iniciantes', 'produtividade'].map((tag) => (
          <Badge key={tag} color="neutral" appearance="soft" format="pill" label={`#${tc(tag)}`} />
        ))}
      </div>
    </ArticleContent>
  );
}

function LeiaTambem() {
  const { t, tc } = useT();
  return (
    <SiteSection spacing="wide" label={t('paginas.site.textos.leiaTambem')}>
      <SectionHeader title={t('paginas.site.textos.leiaTambem')} />
      <div className="demo-site-grade demo-site-grade--280">
        {POSTS(t).slice(0, 3).map((p) => (
          <ContentCard key={p.titulo} href="/site/blog/post" tags={<span className="demo-site-cat-tx">{p.cat}</span>} title={tc(p.titulo)} />
        ))}
      </div>
    </SiteSection>
  );
}

/** Coluna da direita do blog: newsletter, mais lidos e banner (a mesma da listagem). */
function LateralBlog() {
  const { t, tc } = useT();
  return (
    <aside className="demo-site-lateral" aria-label={t('paginas.site.textos.maisDoBlog')}>
      <Newsletter description={t('paginas.site.textos.umEMailPor')} onSubscribe={() => undefined} />
      <Card title={t('paginas.site.secoes.maisLidos')}>
        <NumberedList size="compact" label={t('paginas.site.textos.maisLidos')} items={POSTS(t).slice(1, 5).map((p) => ({ title: tc(p.titulo), href: '/site/blog/post' }))} />
      </Card>
      <Imagem legenda={t('paginas.site.textos.banner')} proporcao="4 / 3" className="demo-site-img--tracejada" />
    </aside>
  );
}

/** Post sem coluna lateral: cabeçalho, capa e texto na mesma coluna de leitura, centralizada. */
function PostCompleto() {
  const { t } = useT();
  return (
    <article>
      <SiteSection spacing="compact" label={t('paginas.site.textos.cabecalhoDoPost')} className="demo-site-post">
        <CabecalhoPost />
      </SiteSection>
      <div className="demo-site-capa">
        <Imagem legenda={t('paginas.site.textos.imagemDeCapa')} proporcao="21 / 9" />
      </div>
      <SiteSection label={t('paginas.site.textos.textoDoPost')}>
        <TextoPost />
      </SiteSection>
      <LeiaTambem />
    </article>
  );
}

/** Post com a coluna da direita do blog: o texto fica na coluna da esquerda, alinhado a ela. */
function PostComLateral() {
  const { t } = useT();
  return (
    <>
      <SiteSection spacing="wide" label={t('paginas.site.textos.post')}>
        <div className="demo-site-lista-lateral">
          <article className="demo-site-post-coluna">
            <CabecalhoPost />
            <Imagem legenda={t('paginas.site.textos.imagemDeCapa')} proporcao="16 / 9" />
            <TextoPost className="demo-site-post-texto" />
          </article>
          <LateralBlog />
        </div>
      </SiteSection>
      <LeiaTambem />
    </>
  );
}

/* ---------------- Contato ---------------- */

function Contato() {
  const { t } = useT();
  const [enviado, setEnviado] = useState(false);
  const [f, setF] = useState({ nome: '', email: '', telefone: '', assunto: 'orcamento' as string | null, mensagem: '' });
  return (
    <>
      <CabecalhoPaginaSite atual={t('paginas.site.textos.contato')} titulo={t('paginas.site.textos.faleComAGente')} descricao={t('paginas.site.textos.respondemosEmAteUm')} />
      <SiteSection spacing="wide" label={t('paginas.site.textos.formularioDeContato')}>
        <div className="demo-site-lista-lateral">
          <Card className="demo-site-form">
            {enviado ? (
              <EmptyState title={t('paginas.site.textos.mensagemEnviada')} description={t('paginas.site.textos.retornaremosEmBrevePelo')} icon="circle-check">
                <Button label={t('paginas.site.textos.enviarOutra')} severity="secondary" appearance="outline" onClick={() => setEnviado(false)} />
              </EmptyState>
            ) : (
              <form
                className="demo-site-form-grade"
                onSubmit={(e) => {
                  e.preventDefault();
                  setEnviado(true);
                }}
              >
                <TextField label={t('paginas.site.textos.nome')} placeholder={t('paginas.site.textos.seuNome')} value={f.nome} onChange={(nome) => setF({ ...f, nome })} />
                <EmailField label={t('paginas.site.textos.eMail')} placeholder={t('paginas.site.textos.voceEmailCom')} value={f.email} onChange={(email) => setF({ ...f, email })} />
                <PhoneField label={t('paginas.site.textos.telefone')} value={f.telefone} onChange={(telefone) => setF({ ...f, telefone })} />
                <SelectField
                  label={t('paginas.site.textos.assunto')}
                  value={f.assunto}
                  onChange={(assunto) => setF({ ...f, assunto })}
                  options={[
                    { value: 'orcamento', label: t('paginas.site.textos.orcamento') },
                    { value: 'suporte', label: t('paginas.site.textos.suporte') },
                    { value: 'parcerias', label: t('paginas.site.textos.parcerias') },
                    { value: 'outro', label: t('paginas.site.textos.outro') },
                  ]}
                />
                <TextareaField className="demo-site-form-cheio" label={t('paginas.site.textos.mensagem')} placeholder={t('paginas.site.textos.comoPodemosAjudar')} value={f.mensagem} onChange={(mensagem) => setF({ ...f, mensagem })} />
                <div className="demo-site-form-pe">
                  <span>{t('paginas.site.textos.aoEnviarVoceConcorda')}</span>
                  <Button label={t('paginas.site.textos.enviarMensagem')} size="large" type="submit" />
                </div>
              </form>
            )}
          </Card>
          <aside className="demo-site-lateral" aria-label={t('paginas.site.textos.outrosCanais')}>
            <FeatureCard format="horizontal" icon="phone" eyebrow={t('paginas.site.textos.telefoneWhatsapp')} title="(11) 0000-0000" />
            <FeatureCard format="horizontal" icon="mail" eyebrow={t('paginas.site.textos.eMail')} title={t('paginas.site.textos.contatoSuamarcaCom')} />
            <FeatureCard format="horizontal" icon="map-pin" eyebrow={t('paginas.site.textos.endereco')} title={t('paginas.site.textos.ruaExemplo123Cidade')} />
            <Imagem legenda={t('paginas.site.textos.mapa')} proporcao="4 / 3" />
          </aside>
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Páginas legais (termos, privacidade, cookies) ---------------- */

interface SecaoLegal {
  id: string;
  titulo: string;
  conteudo: ReactNode;
}

/** Modelo das páginas legais: sumário ao lado, aviso de texto de exemplo e seções numeradas. */
function PaginaLegal({ atual, titulo, atualizacao, introducao, secoes }: { atual: string; titulo: string; atualizacao: string; introducao: ReactNode; secoes: SecaoLegal[] }) {
  const { t, tc } = useT();
  const numeradas = secoes.map((s, i) => ({ ...s, label: `${i + 1}. ${tc(s.titulo)}` }));
  return (
    <>
      <CabecalhoPaginaSite atual={atual} titulo={titulo} descricao={t('paginas.site.textos.ultimaAtualizacaoAtualizacaoEm', { atualizacao, atualizacao2: atualizacao })} />
      <SiteSection spacing="wide" label={t('paginas.site.textos.textoTitulo', { titulo })}>
        <div className="demo-site-termos">
          <aside className="demo-site-termos-sumario">
            <TableOfContents items={numeradas} />
          </aside>
          <ArticleContent className="demo-site-termos-texto">
            <Alert
              severity="warning"
              title={t('paginas.site.textos.textoDeExemplo')}
              message={t('paginas.site.textos.esteEUmModelo')}
            />
            {introducao}
            {numeradas.map((s) => (
              <section key={s.id} className="demo-site-legal-secao" aria-labelledby={s.id}>
                <h2 id={s.id}>{tc(s.label)}</h2>
                {s.conteudo}
              </section>
            ))}
          </ArticleContent>
        </div>
      </SiteSection>
    </>
  );
}

// recebe o `t` de quem usa: o texto fica no dicionário
const contatoLegal = (t: TradutorDemo['t']) => (
  <p>{t('paginas.site.textos.duvidas2')}<a href="#/site/contato">{t('paginas.site.textos.faleComAGente2')}</a>{t('paginas.site.textos.escrevaParaContatoSuamarca')}</p>
);

function Termos() {
  const { t, tc } = useT();
  return (
    <PaginaLegal
      atual={t('paginas.site.textos.termosDeUso2')}
      titulo={t('paginas.site.textos.termosDeUso2')}
      atualizacao="05/11/2026"
      introducao={
        <p>{t('paginas.site.textos.estesTermosDeUso')}<b>{tc(MARCA)}</b>{t('paginas.site.textos.leiaComAtencaoAo')}</p>
      }
      secoes={[
        {
          id: 'aceitacao',
          titulo: t('paginas.site.textos.aceitacaoDosTermos'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.aoCriarUmaConta')}<a href="#/site/privacidade">{t('paginas.site.textos.politicaDePrivacidade')}</a>{t('paginas.site.textos.seNaoConcordarNao')}</p>
              <p>{t('paginas.site.textos.quemUsaOsServicos')}</p>
            </>
          ),
        },
        {
          id: 'definicoes',
          titulo: t('paginas.site.textos.definicoes'),
          conteudo: (
            <ul>
              <li>{rico(t('paginas.site.textos.servicosOSiteOs', { MARCA }))}</li>
              <li>{rico(t('paginas.site.textos.usuarioAPessoaQue'))}</li>
              <li>{rico(t('paginas.site.textos.contaOCadastroPessoal'))}</li>
            </ul>
          ),
        },
        {
          id: 'cadastro',
          titulo: t('paginas.site.textos.cadastroEConta'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.paraAlgumasFuncoesE')}</p>
              <p>{t('paginas.site.textos.sePerceberQualquerUso', { MARCA })}</p>
            </>
          ),
        },
        {
          id: 'uso',
          titulo: t('paginas.site.textos.usoPermitido'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.voceSeComprometeA')}</p>
              <ol>
                <li>{t('paginas.site.textos.tentarAcessarAreasContas')}</li>
                <li>{t('paginas.site.textos.enviarConteudoIlegalOfensivo')}</li>
                <li>{t('paginas.site.textos.copiarRevenderOuExplorar')}</li>
                <li>{t('paginas.site.textos.usarRobosOuProgramas')}</li>
              </ol>
            </>
          ),
        },
        {
          id: 'pagamentos',
          titulo: t('paginas.site.textos.pagamentosECancelamento'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.osPrecosAsFormas')}<a href="#/site/servicos">{t('paginas.site.textos.servicosEPlanos')}</a>{t('paginas.site.textos.asAssinaturasSaoRenovadas')}</p>
              <p>{t('paginas.site.textos.vocePodeCancelarQuando')}</p>
            </>
          ),
        },
        {
          id: 'propriedade',
          titulo: t('paginas.site.textos.propriedadeIntelectual'),
          conteudo: <p>{t('paginas.site.textos.marcasLogotiposTextosImagens', { MARCA })}</p>,
        },
        {
          id: 'dados',
          titulo: t('paginas.site.textos.privacidadeEDadosPessoais'),
          conteudo: (
            <p>{t('paginas.site.textos.tratamosOsDadosPessoais')}<a href="#/site/privacidade">{t('paginas.site.textos.politicaDePrivacidade')}</a>{t('paginas.site.textos.oUsoDeCookies')}<a href="#/site/cookies">{t('paginas.site.textos.politicaDeCookies')}</a>.
            </p>
          ),
        },
        {
          id: 'responsabilidade',
          titulo: t('paginas.site.textos.limitacaoDeResponsabilidade'),
          conteudo: (
            <p>{t('paginas.site.textos.trabalhamosParaManterOs', { MARCA })}</p>
          ),
        },
        {
          id: 'alteracoes',
          titulo: t('paginas.site.textos.alteracoesDestesTermos'),
          conteudo: <p>{t('paginas.site.textos.estesTermosPodemMudar')}</p>,
        },
        {
          id: 'foro',
          titulo: t('paginas.site.textos.leiAplicavelEForo'),
          conteudo: <p>{t('paginas.site.textos.estesTermosSeguemAs')}</p>,
        },
        { id: 'contato', titulo: t('paginas.site.textos.contato'), conteudo: contatoLegal(t) },
      ]}
    />
  );
}

function Privacidade() {
  const { t, tc } = useT();
  return (
    <PaginaLegal
      atual={t('paginas.site.textos.politicaDePrivacidade')}
      titulo={t('paginas.site.textos.politicaDePrivacidade')}
      atualizacao="05/11/2026"
      introducao={
        <p>{t('paginas.site.textos.estaPoliticaExplicaComo')}<b>{tc(MARCA)}</b>{t('paginas.site.textos.coletaUsaGuardaE')}</p>
      }
      secoes={[
        {
          id: 'controlador',
          titulo: t('paginas.site.textos.quemCuidaDosSeus'),
          conteudo: (
            <p>{t('paginas.site.textos.aMarcaEA', { MARCA })}</p>
          ),
        },
        {
          id: 'coleta',
          titulo: t('paginas.site.textos.dadosQueColetamos'),
          conteudo: (
            <ul>
              <li>{rico(t('paginas.site.textos.queVoceInformaNome'))}</li>
              <li>{rico(t('paginas.site.textos.deUsoPaginasVisitadas'))}</li>
              <li>{rico(t('paginas.site.textos.dePagamentoTratadosPelo'))}</li>
            </ul>
          ),
        },
        {
          id: 'finalidade',
          titulo: t('paginas.site.textos.paraQueUsamosOs'),
          conteudo: (
            <ol>
              <li>{t('paginas.site.textos.prestarOsServicosContratados')}</li>
              <li>{t('paginas.site.textos.enviarComunicacoesSobreA')}</li>
              <li>{t('paginas.site.textos.cumprirObrigacoesLegaisComo')}</li>
              <li>{t('paginas.site.textos.manterOsServicosSeguros')}</li>
            </ol>
          ),
        },
        {
          id: 'bases',
          titulo: t('paginas.site.textos.basesLegais'),
          conteudo: <p>{t('paginas.site.textos.tratamosOsDadosCom')}</p>,
        },
        {
          id: 'compartilhamento',
          titulo: t('paginas.site.textos.compartilhamento'),
          conteudo: <p>{t('paginas.site.textos.compartilhamosDadosSoCom')}</p>,
        },
        {
          id: 'guarda',
          titulo: t('paginas.site.textos.guardaESeguranca'),
          conteudo: <p>{t('paginas.site.textos.guardamosOsDadosPelo')}</p>,
        },
        {
          id: 'direitos',
          titulo: t('paginas.site.textos.seusDireitos'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.pelaLgpdVocePode')}</p>
              <ul>
                <li>{t('paginas.site.textos.aConfirmacaoDeQue')}</li>
                <li>{t('paginas.site.textos.aCorrecaoDeDados')}</li>
                <li>{t('paginas.site.textos.aExclusaoDosDados')}</li>
                <li>{t('paginas.site.textos.aPortabilidadeParaOutro')}</li>
                <li>{t('paginas.site.textos.informacoesSobreComQuem')}</li>
              </ul>
              <blockquote>{t('paginas.site.textos.paraExercerSeusDireitos')}</blockquote>
            </>
          ),
        },
        {
          id: 'cookies-privacidade',
          titulo: t('paginas.site.textos.cookies'),
          conteudo: (
            <p>{t('paginas.site.textos.usamosCookiesParaO')}<a href="#/site/cookies">{t('paginas.site.textos.politicaDeCookies')}</a>.
            </p>
          ),
        },
        {
          id: 'alteracoes-privacidade',
          titulo: t('paginas.site.textos.alteracoesDestaPolitica'),
          conteudo: <p>{t('paginas.site.textos.estaPoliticaPodeMudar')}</p>,
        },
        { id: 'contato-privacidade', titulo: t('paginas.site.textos.contato'), conteudo: contatoLegal(t) },
      ]}
    />
  );
}

function Cookies() {
  const { t, tc } = useT();
  return (
    <PaginaLegal
      atual={t('paginas.site.textos.politicaDeCookies')}
      titulo={t('paginas.site.textos.politicaDeCookies')}
      atualizacao="05/11/2026"
      introducao={
        <p>{t('paginas.site.textos.estaPoliticaExplicaO')}<b>{tc(MARCA)}</b>{t('paginas.site.textos.usaEComoVoce')}<a href="#/site/privacidade">{t('paginas.site.textos.politicaDePrivacidade')}</a>.
        </p>
      }
      secoes={[
        {
          id: 'o-que-sao',
          titulo: t('paginas.site.textos.oQueSaoCookies'),
          conteudo: <p>{t('paginas.site.textos.cookiesSaoPequenosArquivos')}</p>,
        },
        {
          id: 'tipos',
          titulo: t('paginas.site.textos.cookiesQueUsamos'),
          conteudo: (
            <ul>
              <li>{rico(t('paginas.site.textos.necessariosMantemASessao'))}</li>
              <li>{rico(t('paginas.site.textos.deDesempenhoMedemDe'))}</li>
              <li>{rico(t('paginas.site.textos.deMarketingMostramAnuncios'))}</li>
            </ul>
          ),
        },
        {
          id: 'terceiros',
          titulo: t('paginas.site.textos.cookiesDeTerceiros'),
          conteudo: <p>{t('paginas.site.textos.algumasFerramentasDeMedicao')}</p>,
        },
        {
          id: 'controle',
          titulo: t('paginas.site.textos.comoControlarOsCookies'),
          conteudo: (
            <>
              <p>{t('paginas.site.textos.vocePodeAceitarOu')}</p>
              <p>{t('paginas.site.textos.tambemEPossivelApagar')}</p>
            </>
          ),
        },
        {
          id: 'prazo',
          titulo: t('paginas.site.textos.porQuantoTempo'),
          conteudo: <p>{t('paginas.site.textos.osCookiesDeSessao')}</p>,
        },
        {
          id: 'alteracoes-cookies',
          titulo: t('paginas.site.textos.alteracoesDestaPolitica'),
          conteudo: <p>{t('paginas.site.textos.estaPoliticaPodeMudar2')}</p>,
        },
        { id: 'contato-cookies', titulo: t('paginas.site.textos.contato'), conteudo: contatoLegal(t) },
      ]}
    />
  );
}
