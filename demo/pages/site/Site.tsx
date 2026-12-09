import { CourseHtml } from './CourseHtml';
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
import { SiteSupport } from './SiteSupport';
import { Courses, CoursePage, FreeMaterial } from './SiteCourses';
import { ExamsArticle, ExamsFlashcards, ExamsHome, ExamsMaterial, ExamsNews, ExamsPosition, ExamsRanking } from './SiteExams';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

/*
 * Template pages of a generic institutional website (SiteShell), with the template's
 * sample texts: replace "Sua Marca" and the texts with the company's.
 * Fixed data, for the visual test.
 */

const BRAND = 'Sua Marca';

/** Template brand: navy square, blue diamond and orange dot (SVG, no file). */
const LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><defs><clipPath id="m"><rect width="36" height="36" rx="10"/></clipPath></defs><g clip-path="url(#m)"><rect width="36" height="36" fill="#0b1a36"/><rect x="18" y="18" width="22" height="22" rx="6" fill="#1f5fe0" transform="rotate(45 29 29)"/></g><circle cx="18" cy="18" r="5" fill="#ff9a2e"/></svg>',
)}`;

const NAV = (t: DemoTranslator['t']) => ([
  { label: t('pages.site.texts.home'), route: '/site' },
  { label: t('pages.site.texts.about'), route: '/site/about' },
  { label: t('pages.site.texts.services'), route: '/site/services' },
  { label: t('pages.siteCourses.texts.courses'), route: '/site/courses' },
  { label: t('pages.site.texts.blog'), route: '/site/blog' },
  { label: t('pages.site.texts.contact'), route: '/site/contact' },
]);

/** Menu of the public exams website (Site > Concursos): the same frame, its own sections. */
const EXAMS_NAV = (t: DemoTranslator['t']) => ([
  { label: t('pages.siteExams.texts.exams'), route: '/site/exams' },
  { label: t('pages.siteExams.texts.news'), route: '/site/exams/news' },
  { label: t('pages.siteExams.texts.ranking'), route: '/site/exams/ranking' },
  { label: t('pages.siteExams.texts.flashcards'), route: '/site/exams/flashcards' },
  { label: t('pages.site.texts.contact'), route: '/site/contact' },
]);

interface Post {
  cat: string;
  title: string;
  date: string;
}

const POSTS = (t: DemoTranslator['t']): Post[] => ((
  [
    [t('pages.site.texts.guides'), t('pages.site.texts.howTakeFirstStep'), '05/11/2026'],
    [t('pages.site.texts.news'), t('pages.site.texts.whatChangedNewVersion'), '03/11/2026'],
    [t('pages.site.texts.tips'), t('pages.site.texts.n7SimpleTipsMake'), '30/10/2026'],
    [t('pages.site.texts.caseStudies'), t('pages.site.texts.howCustomerCutCosts'), '27/10/2026'],
    [t('pages.site.texts.guides'), t('pages.site.texts.fullChecklistBeforeHiring'), '22/10/2026'],
    [t('pages.site.texts.tips'), t('pages.site.texts.commonMistakesHowAvoid'), '18/10/2026'],
    [t('pages.site.texts.news'), t('pages.site.texts.newSupportChannelsYou'), '14/10/2026'],
    [t('pages.site.texts.caseStudies'), t('pages.site.texts.spreadsheetsResultsCustomersTurnaround'), '09/10/2026'],
    [t('pages.site.texts.guides'), t('pages.site.texts.howChooseRightPlan'), '03/10/2026'],
    [t('pages.site.texts.tips'), t('pages.site.texts.planYourWeekFifteen'), '29/09/2026'],
    [t('pages.site.texts.news'), t('pages.site.texts.eventsCalendarNextQuarter'), '24/09/2026'],
    [t('pages.site.texts.caseStudies'), t('pages.site.texts.fasterSupportSimpleRoutine'), '19/09/2026'],
  ] as const
).map(([cat, title, date]) => ({ cat, title, date })));

/** Template image area (striped, with a caption), to be replaced by the real photo. */
export function Image({ legendNode, ratio, className }: { legendNode?: string; ratio?: string; className?: string }) {
  return (
    <div className={`demo-site-img ${className ?? ''}`} style={ratio ? { aspectRatio: ratio } : undefined} aria-hidden="true">
      {legendNode}
    </div>
  );
}

/** Internal demo link (routes in `#hash`, so Ctrl+click opens the right page). */
export function LinkDemo({ route, children }: { route: string; children: ReactNode }) {
  return (
    <a className="demo-site-link" href={`#${route}`}>
      {children}
    </a>
  );
}

export function SitePage({ route, navigate }: { route: string; navigate: (rota: string) => void }) {
  const { t, tc } = useT();
  // a new page starts at the top (the site scrolls the window, not a panel)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);
  const pages: Record<string, ReactNode> = {
    '/site/home-light': <Home navigate={navigate} band="light" />,
    '/site/about': <About />,
    '/site/services': <Services navigate={navigate} />,
    '/site/blog': <Blog />,
    '/site/blog/post': <FullPost />,
    '/site/blog/post-sidebar': <PostWithSidebar />,
    '/site/contact': <Contact />,
    '/site/courses': <Courses navigate={navigate} />,
    '/site/courses/course': <CoursePage navigate={navigate} />,
    '/site/courses/course-html': <CourseHtml countdown />,
    '/site/courses/course-html-2': <CourseHtml countdown={false} />,
    '/site/free-material': <FreeMaterial />,
    '/site/exams': <ExamsHome navigate={navigate} />,
    '/site/exams/news': <ExamsNews navigate={navigate} />,
    '/site/exams/article': <ExamsArticle navigate={navigate} />,
    '/site/exams/ranking': <ExamsRanking navigate={navigate} />,
    '/site/exams/ranking-position': <ExamsPosition navigate={navigate} />,
    '/site/exams/flashcards': <ExamsFlashcards navigate={navigate} />,
    '/site/exams/material': <ExamsMaterial />,
    '/site/terms': <Terms />,
    '/site/privacy': <Privacy />,
    '/site/cookies': <Cookies />,
  };

  const exams = route.startsWith('/site/exams');
  const nav = exams ? EXAMS_NAV(t) : NAV(t);

  return (
    <SiteShell
      brand={{ name: BRAND, href: exams ? '/site/exams' : '/site', logo: LOGO }}
      nav={nav}
      currentRoute={route}
      // demo routes live in the #hash: the real link points to "#/site/…"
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
          <span>{t('pages.site.texts.contatoSuamarcaCom')}</span>
        </>
      }
      actions={
        <>
          <Button label={t('pages.site.texts.sign')} severity="secondary" appearance="outline" onClick={() => navigate('/login')} />
          <Button label={t('pages.site.texts.contactUs')} onClick={() => navigate('/site/contact')} />
        </>
      }
      footer={
        <SiteFooter
          name={tc(BRAND)}
          description={t('pages.site.texts.sentenceSumsUpWhat')}
          extra={<Newsletter appearance="row" buttonLabel={t('pages.site.texts.subscribe')} onSubscribe={() => undefined} />}
          columns={[
            { title: t('pages.site.texts.navigation'), links: nav },
            {
              title: t('pages.site.texts.legal'),
              links: [
                { label: t('pages.site.texts.termsUse'), route: '/site/terms' },
                { label: t('pages.site.texts.privacyPolicy'), route: '/site/privacy' },
                { label: t('pages.site.texts.cookies'), route: '/site/cookies' },
              ],
            },
          ]}
          copyright={`© 2026 ${tc(BRAND)}. ${tc('Todos os direitos reservados.')}`}
          social={[
            { label: t('pages.site.texts.instagram'), route: '/site' },
            { label: t('pages.site.texts.linkedin'), route: '/site' },
            { label: t('pages.site.texts.youtube'), route: '/site' },
          ]}
        />
      }
    >
      {pages[route] ?? <Home navigate={navigate} band="dark" />}
      <SiteSupport navigate={navigate} />
    </SiteShell>
  );
}

/* ---------------- Home ---------------- */

const HOME_TITLE = (t: DemoTranslator['t']) => (t('pages.site.texts.strongSentenceSaysWhat'));
const HOME_TEXT = (t: DemoTranslator['t']) => (t('pages.site.texts.shortParagraphExplainingWho'));

const HIGHLIGHTS = (t: DemoTranslator['t']) => ([
  { icon: <Zap />, title: t('pages.site.texts.quickStart'), text: t('pages.site.texts.explainOneSentenceHow') },
  { icon: 'shield', title: t('pages.site.texts.safeReliable'), text: t('pages.site.texts.talkAboutGuaranteesCertifications') },
  { icon: 'chart-line', title: t('pages.site.texts.measuredResults'), text: t('pages.site.texts.showHowCustomerFollows') },
  { icon: 'users', title: t('pages.site.texts.specializedTeam'), text: t('pages.site.texts.highlightExperiencePeopleBehind') },
  { icon: 'clock', title: t('pages.site.texts.responsiveSupport'), text: t('pages.site.texts.responseTimesHoursAvailability') },
  { icon: 'message-square', title: t('pages.site.texts.humanSupport'), text: t('pages.site.texts.contactChannelsHowCustomer') },
] as const);

const FAQ = (t: DemoTranslator['t']) => ([
  [t('pages.site.texts.howDoesSupportWork'), t('pages.site.texts.explainHereSupportStep')],
  [t('pages.site.texts.whatPaymentMethods'), t('pages.site.texts.listAcceptedMethodsCard')],
  [t('pages.site.texts.canICancelWhenever'), t('pages.site.texts.describeCancellationPolicyClearly')],
  [t('pages.site.texts.doYouServeAll'), t('pages.site.texts.stateYourServiceArea')],
]);

function Home({ navigate, band }: { navigate: (route: string) => void; band: 'dark' | 'light' }) {
  const { t, tc } = useT();
  const buttons = (
    <div className="demo-line">
      <Button label={t('pages.site.texts.getStarted')} size="large" severity={band === 'dark' ? 'accent' : 'primary'} onClick={() => navigate('/site/contact')} />
      <Button label={t('pages.site.texts.seeServices')} size="large" severity="secondary" appearance="outline" onClick={() => navigate('/site/services')} />
    </div>
  );
  return (
    <>
      {band === 'dark' ? (
        <HeroSection
          eyebrowBadge={t('pages.site.texts.yourSloganNewsHere')}
          title={HOME_TITLE(t)}
          highlight={tc("negócio")}
          description={HOME_TEXT(t)}
          aside={
            <div className="demo-site-hero-media">
              <div className="demo-site-hero-background" aria-hidden="true" />
              <Image legendNode={t('pages.site.texts.mainImageProductMockup')} ratio="5 / 4" className="demo-site-img--dark" />
              <div className="demo-site-hero-seal">
                <span className="demo-site-hero-seal-icon" aria-hidden="true">
                  ✓
                </span>
                <span>{rich(t('pages.site.texts.quickHighlight'))}<span>{t('pages.site.texts.differentiatorOneLine')}</span>
                </span>
              </div>
            </div>
          }
        >
          {buttons}
          <StatsBar
            appearance="simple"
            label={t('pages.site.texts.companyFigures')}
            items={[
              { value: '+1.200', label: t('pages.site.texts.customersServed') },
              { value: '4,9/5', label: t('pages.site.texts.averageRating') },
              { value: tc('10 anos'), label: t('pages.site.texts.market') },
            ]}
          />
        </HeroSection>
      ) : (
        <HeroSection
          appearance="light"
          eyebrowBadge={t('pages.site.texts.yourSloganNewsHere')}
          title={HOME_TITLE(t)}
          highlight={tc("negócio")}
          description={HOME_TEXT(t)}
          media={<Image legendNode={t('pages.site.texts.mainImageProductMockup')} ratio="16 / 7" />}
        >
          {buttons}
        </HeroSection>
      )}

      <SiteSection spacing="compact" label={t('pages.site.texts.customers')}>
        <div className="demo-site-logos">
          <span>{t('pages.site.texts.whoAlreadyTrustsUs')}</span>
          <ul>
            {['LOGO 1', 'LOGO 2', 'LOGO 3', 'LOGO 4', 'LOGO 5', 'LOGO 6'].map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </SiteSection>

      <SiteSection label={t('pages.site.texts.differentiators')}>
        <SectionHeader
          eyebrow={t('pages.site.texts.differentiators')}
          title={t('pages.site.texts.whyChoose', { BRAND: tc(BRAND) })}
          description={t('pages.site.texts.listMainBenefitsEach')}
        />
        <div className="demo-site-grid demo-site-grid--300">
          {HIGHLIGHTS(t).map((d) => (
            <FeatureCard key={d.title} icon={d.icon} title={tc(d.title)}>
              {tc(d.text)}
            </FeatureCard>
          ))}
        </div>
      </SiteSection>

      <SiteSection label={t('pages.site.texts.howWorks')}>
        <div className="demo-site-split">
          <Image legendNode={t('pages.site.texts.photoTeamSpaceProduct')} ratio="4 / 3" />
          <div className="demo-stack">
            <SectionHeader eyebrow={t('pages.site.texts.howWorks')} title={t('pages.site.texts.firstContactResultsThree')} />
            <NumberedList
              label={t('pages.site.texts.steps')}
              items={[
                { title: t('pages.site.texts.firstContact'), description: t('pages.site.texts.customerTellsUsWhat') },
                { title: t('pages.site.texts.tailoredProposal'), description: t('pages.site.texts.youPresentSolutionDeadlines') },
                { title: t('pages.site.texts.deliveryFollowUp'), description: t('pages.site.texts.workDoneFollowedUp') },
              ]}
            />
          </div>
        </div>
      </SiteSection>

      <SiteSection spacing="compact" label={t('pages.site.texts.figures')}>
        <StatsBar
          label={t('pages.site.texts.companyFigures')}
          items={[
            { value: '1.200', suffix: '+', label: t('pages.site.texts.customersServed') },
            { value: '98', suffix: '%', label: t('pages.site.texts.satisfaction') },
            { value: '24', suffix: 'h', label: t('pages.site.texts.firstReply') },
            { value: '10', label: t('pages.site.texts.yearsExperience') },
          ]}
        />
      </SiteSection>

      <SiteSection label={t('pages.site.texts.testimonials')}>
        <SectionHeader eyebrow={t('pages.site.texts.testimonials')} title={t('pages.site.texts.whatCustomersSay')} />
        <div className="demo-site-grid demo-site-grid--320">
          <TestimonialCard text={t('pages.site.texts.roomRealCustomerTestimonial')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} />
          <TestimonialCard text={t('pages.site.texts.anotherShortTestimonialHighlighting')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} />
          <TestimonialCard text={t('pages.site.texts.thirdTestimonialReinforcingTrust')} name={tc("Nome do Cliente")} role={tc("Cargo · Empresa")} rating={4} />
        </div>
      </SiteSection>

      <SiteSection label={t('pages.site.texts.blog')}>
        <SectionHeader eyebrow={t('pages.site.texts.blog')} title={t('pages.site.texts.recentContent')} action={<LinkDemo route="/site/blog">{t('pages.site.texts.seeAll')}</LinkDemo>} />
        <div className="demo-site-grid demo-site-grid--300">
          {POSTS(t).slice(0, 3).map((p) => (
            <ContentCard
              key={p.title}
              href="/site/blog/post"
              media={<Image legendNode={t('pages.site.texts.postImage')} />}
              tags={
                <>
                  <Badge color="primary" appearance="soft" format="pill" label={p.cat} />
                  <span>{p.date}</span>
                </>
              }
              title={tc(p.title)}
            />
          ))}
        </div>
      </SiteSection>

      <SiteSection width="narrow" label={t('pages.site.texts.frequentlyAskedQuestions')}>
        <SectionHeader eyebrow={t('pages.site.texts.questions')} title={t('pages.site.texts.frequentlyAskedQuestions')} align="center" />
        <Accordion icon="more" defaultOpenItems={['0']}>
          {FAQ(t).map(([p, r], i) => (
            <AccordionItem key={p} value={String(i)} title={p}>
              {r}
            </AccordionItem>
          ))}
        </Accordion>
      </SiteSection>

      <SiteSection spacing="wide" label={t('pages.site.texts.contact')}>
        <CtaBanner
          title={t('pages.site.texts.readyStartTalkOur')}
          description={t('pages.site.texts.supportingLineMainPromise')}
          actions={
            <>
              <Button label={t('pages.site.texts.requestContact')} size="large" severity="accent" onClick={() => navigate('/site/contact')} />
              <Button label={t('pages.site.texts.seePlans')} size="large" appearance="outline" onClick={() => navigate('/site/services')} />
            </>
          }
        />
      </SiteSection>
    </>
  );
}

/* ---------------- Sobre ---------------- */

export function SitePageHeader({ current, title, description }: { current: string; title: string; description?: string }) {
  const { t } = useT();
  return (
    <SiteSection background="surface" label={current}>
      <Breadcrumb items={[{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' }, { label: current }]} />
      <SectionHeader level={1} size="page" title={title} description={description} />
    </SiteSection>
  );
}

function About() {
  const { t, tc } = useT();
  return (
    <>
      <SitePageHeader
        current={t('pages.site.texts.about')}
        title={t('pages.site.texts.sentenceAboutMissionStory', { BRAND: tc(BRAND) })}
        description={t('pages.site.texts.tellFewLinesWhen')}
      />
      <SiteSection label={t('pages.site.texts.ourStory')}>
        <div className="demo-site-split">
          <div className="demo-site-text">
            <h2>{t('pages.site.texts.ourStory')}</h2>
            <p>{t('pages.site.texts.blockLongerTextAbout')}</p>
            <p>{t('pages.site.texts.secondParagraphCanTalk')}</p>
            <StatsBar
              appearance="cards"
              label={t('pages.site.texts.companyFigures2')}
              items={[
                { value: '10', label: t('pages.site.texts.years') },
                { value: '1.200', suffix: '+', label: t('pages.site.texts.customers2') },
                { value: '25', label: t('pages.site.texts.people') },
              ]}
            />
          </div>
          <Image legendNode={t('pages.site.texts.companyPhoto')} ratio="1" />
        </div>
      </SiteSection>
      <SiteSection spacing="compact" label={t('pages.site.texts.ourValues')}>
        <SectionHeader title={t('pages.site.texts.ourValues')} />
        <div className="demo-site-grid demo-site-grid--260">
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
      <SiteSection spacing="wide" label={t('pages.site.texts.team')}>
        <SectionHeader title={t('pages.site.texts.team')} />
        <div className="demo-site-grid demo-site-grid--220">
          {[tc('Fundador(a)'), tc('Diretor(a) de Operações'), tc('Atendimento'), tc('Marketing')].map((role) => (
            <ContentCard key={role} className="demo-site-person" media={<Image legendNode={t('pages.site.texts.photo')} />} title={t('pages.site.texts.firstLast')} summary={role} />
          ))}
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Services and plans ---------------- */

const PLANS = (t: DemoTranslator['t']) => ([
  { name: t('pages.site.texts.basic'), description: t('pages.site.texts.thoseJustStarting'), monthly: '49', yearly: '39', items: [t('pages.site.texts.essentialFeature1'), t('pages.site.texts.essentialFeature2'), t('pages.site.texts.emailSupport'), t('pages.site.texts.n1User')] },
  {
    name: t('pages.site.texts.professional'),
    description: t('pages.site.texts.growingBusinesses'),
    monthly: '99',
    yearly: '79',
    items: [t('pages.site.texts.everythingBasic'), t('pages.site.texts.advancedFeature1'), t('pages.site.texts.advancedFeature2'), t('pages.site.texts.prioritySupport'), t('pages.site.texts.up5Users')],
    accent: true,
  },
  { name: t('pages.site.texts.enterprise'), description: t('pages.site.texts.largerTeams'), monthly: '199', yearly: '159', items: [t('pages.site.texts.everythingProfessional'), t('pages.site.texts.customIntegrations'), t('pages.site.texts.accountManager'), t('pages.site.texts.unlimitedUsers')] },
]);

function Services({ navigate }: { navigate: (route: string) => void }) {
  const { t, tc } = useT();
  const [billing, setBilling] = useState('mensal');
  const yearly = billing === 'anual';
  return (
    <>
      <HeroSection
        top={<Breadcrumb items={[{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' }, { label: t('pages.site.texts.services') }]} />}
        title={t('pages.site.texts.servicesPlansEveryNeed')}
        description={t('pages.site.texts.presentWhatYouOffer')}
      />
      <SiteSection label={t('pages.site.texts.services')}>
        <div className="demo-site-grid demo-site-grid--340">
          {(
            [
              ['package', tc('Serviço ou produto 1')],
              ['pencil', tc('Serviço ou produto 2')],
              ['chart-line', tc('Serviço ou produto 3')],
              ['message-square', tc('Serviço ou produto 4')],
            ] as const
          ).map(([icon, title]) => (
            <FeatureCard key={title} format="horizontal" icon={icon} title={title} action={<LinkDemo route="/site/contact">{t('pages.site.texts.learnMore')}</LinkDemo>}>{t('pages.site.texts.shortDescriptionWhatIncluded')}</FeatureCard>
          ))}
        </div>
      </SiteSection>
      <SiteSection spacing="wide" label={t('pages.site.texts.plans')}>
        <SectionHeader title={t('pages.site.texts.plans')} description={t('pages.site.texts.chooseWhatMakesMost')} align="center" />
        <div className="demo-site-center">
          <Tabs variant="segmented" active={billing} onChange={setBilling} label={t('pages.site.texts.billing')}>
            <Tab value="mensal" label={t('pages.site.texts.monthly')} />
            <Tab value="anual" label={t('pages.site.texts.yearly20')} />
          </Tabs>
        </div>
        <div className="demo-site-grid demo-site-grid--300 demo-site-plans">
          {PLANS(t).map((p) => (
            <PricingCard
              key={p.name}
              name={tc(p.name)}
              description={tc(p.description)}
              price={yearly ? p.yearly : p.monthly}
              period={tc(yearly ? '/mês, cobrado anual' : '/mês')}
              items={p.items}
              featured={p.accent}
              action={
                <Button
                  label={t('pages.site.texts.subscribe2', { name: p.name })}
                  block
                  size="large"
                  severity={p.accent ? 'accent' : 'secondary'}
                  appearance={p.accent ? 'solid' : 'outline'}
                  onClick={() => navigate('/site/contact')}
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

const PER_PAGE = 6;

function Blog() {
  const { t, tc } = useT();
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Todos');
  const [page, setPage] = useState(1);
  const filtered = POSTS(t).slice(1).filter((p) => (cat === 'Todos' || p.cat === cat) && (!search || p.title.toLowerCase().includes(search.toLowerCase())));
  const visibleItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <>
      <SiteSection background="surface" label={t('pages.site.texts.blogFilters')}>
        <Breadcrumb items={[{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' }, { label: t('pages.site.texts.blog') }]} />
        <SectionHeader
          level={1}
          size="page"
          title={t('pages.site.texts.blog')}
          action={
            <SearchInput
              value={term}
              onChange={setTerm}
              onSearch={(t) => {
                setSearch(t);
                setPage(1);
              }}
              placeholder={t('pages.site.texts.searchBlog')}
            />
          }
        />
        <PillFilter
          label={t('pages.site.texts.category')}
          layout="scroll"
          value={cat}
          onChange={(c) => {
            setCat(c);
            setPage(1);
          }}
          options={[tc('Todos'), tc('Guias'), tc('Dicas'), tc('Novidades'), tc('Cases')].map((c) => ({ value: c, label: c }))}
        />
      </SiteSection>
      <SiteSection spacing="wide" label={t('pages.site.texts.posts')}>
        <div className="demo-site-list-side">
          <div className="demo-stack">
            <ContentCard
              format="horizontal"
              level={2}
              href="/site/blog/post-sidebar"
              media={<Image legendNode={t('pages.site.texts.featuredImage')} />}
              tags={
                <>
                  <Badge color="accent" format="pill" label={t('pages.site.texts.featured')} />
                  <Badge color="primary" appearance="soft" format="pill" label={POSTS(t)[0].cat} />
                </>
              }
              title={t('pages.site.texts.featuredPostTitleClear')}
              summary={t('pages.site.texts.twoLineSummaryContent')}
              footer={tc("Nome do autor · 05/11/2026 · 6 min de leitura")}
            />
            {visibleItems.length ? (
              <div className="demo-site-grid demo-site-grid--260">
                {visibleItems.map((p) => (
                  <ContentCard
                    key={p.title}
                    href="/site/blog/post"
                    media={<Image />}
                    tags={
                      <>
                        <span className="demo-site-cat-text">{p.cat}</span>
                        <span>{p.date}</span>
                      </>
                    }
                    title={tc(p.title)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title={t('pages.site.texts.noPostsCategoryYet')} icon="file-text" />
            )}
            {filtered.length > PER_PAGE && <Pagination total={filtered.length} page={page} size={PER_PAGE} onPageChange={setPage} />}
          </div>
          <BlogSidebar />
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Post (without and with a side column) ---------------- */

const POST_BREADCRUMB = (t: DemoTranslator['t']) => ([{ label: t('pages.site.texts.home'), route: '/site', icon: 'house' as const }, { label: t('pages.site.texts.blog'), route: '/site/blog' }, { label: t('pages.site.texts.guides') }]);

function PostHeader() {
  const { t, tc } = useT();
  return (
    <>
      <Breadcrumb items={POST_BREADCRUMB(t)} />
      <SectionHeader level={1} size="page" title={t('pages.site.texts.featuredPostTitleClear')} description={t('pages.site.texts.subheadingSumsUpArticle')} />
      <div className="demo-site-author">
        <Avatar name={tc("Nome do Autor")} size="2.5rem" />
        <span>{rich(t('pages.site.texts.authorName'))}<span>{t('pages.site.texts.n110520266')}</span>
        </span>
      </div>
    </>
  );
}

function PostText({ className }: { className?: string }) {
  const { t, tc } = useT();
  return (
    <ArticleContent className={className}>
      <p>{t('pages.site.texts.firstParagraphArticleReading')}</p>
      <h2>{t('pages.site.texts.subheadingOrganizeContent')}</h2>
      <p>{t('pages.site.texts.runningText')}<a href="#/site/blog">{t('pages.site.texts.links')}</a>{rich(t('pages.site.texts.boldListsSameStyle'))}</p>
      <ul>
        <li>{t('pages.site.texts.listItemImportantPoint')}</li>
        <li>{t('pages.site.texts.anotherShortItem')}</li>
        <li>{t('pages.site.texts.thirdItemClose')}</li>
      </ul>
      <blockquote>{t('pages.site.texts.quoteHighlightWorthStressing')}</blockquote>
      <p>{t('pages.site.texts.closingParagraphCallReaders')}</p>
      <div className="demo-site-tags">
        {['guia', 'iniciantes', 'produtividade'].map((tag) => (
          <Badge key={tag} color="neutral" appearance="soft" format="pill" label={`#${tc(tag)}`} />
        ))}
      </div>
    </ArticleContent>
  );
}

function AlsoRead() {
  const { t, tc } = useT();
  return (
    <SiteSection spacing="wide" label={t('pages.site.texts.readAlso')}>
      <SectionHeader title={t('pages.site.texts.readAlso')} />
      <div className="demo-site-grid demo-site-grid--280">
        {POSTS(t).slice(0, 3).map((p) => (
          <ContentCard key={p.title} href="/site/blog/post" tags={<span className="demo-site-cat-text">{p.cat}</span>} title={tc(p.title)} />
        ))}
      </div>
    </SiteSection>
  );
}

/** The blog's right column: newsletter, most read and banner (the same as the listing's). */
function BlogSidebar() {
  const { t, tc } = useT();
  return (
    <aside className="demo-site-side" aria-label={t('pages.site.texts.moreBlog')}>
      <Newsletter description={t('pages.site.texts.oneEmailWeekBest')} onSubscribe={() => undefined} />
      <Card title={t('pages.site.sections.mostRead')}>
        <NumberedList size="compact" label={t('pages.site.texts.mostRead')} items={POSTS(t).slice(1, 5).map((p) => ({ title: tc(p.title), href: '/site/blog/post' }))} />
      </Card>
      <Image legendNode={t('pages.site.texts.banner')} ratio="4 / 3" className="demo-site-img--dashed" />
    </aside>
  );
}

/** Post without a side column: header, cover and text in the same centered reading column. */
function FullPost() {
  const { t } = useT();
  return (
    <article>
      <SiteSection spacing="compact" label={t('pages.site.texts.postHeader')} className="demo-site-post">
        <PostHeader />
      </SiteSection>
      <div className="demo-site-cover">
        <Image legendNode={t('pages.site.texts.coverImage')} ratio="21 / 9" />
      </div>
      <SiteSection label={t('pages.site.texts.postText')}>
        <PostText />
      </SiteSection>
      <AlsoRead />
    </article>
  );
}

/** Post with the blog's right column: the text stays in the left column, aligned to it. */
function PostWithSidebar() {
  const { t } = useT();
  return (
    <>
      <SiteSection spacing="wide" label={t('pages.site.texts.post')}>
        <div className="demo-site-list-side">
          <article className="demo-site-post-column">
            <PostHeader />
            <Image legendNode={t('pages.site.texts.coverImage')} ratio="16 / 9" />
            <PostText className="demo-site-post-text" />
          </article>
          <BlogSidebar />
        </div>
      </SiteSection>
      <AlsoRead />
    </>
  );
}

/* ---------------- Contato ---------------- */

function Contact() {
  const { t } = useT();
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: '', email: '', phone: '', subject: 'orcamento' as string | null, message: '' });
  return (
    <>
      <SitePageHeader current={t('pages.site.texts.contact')} title={t('pages.site.texts.talkUs')} description={t('pages.site.texts.weReplyWithinOne')} />
      <SiteSection spacing="wide" label={t('pages.site.texts.contactForm')}>
        <div className="demo-site-list-side">
          <Card className="demo-site-form">
            {sent ? (
              <EmptyState title={t('pages.site.texts.messageSent')} description={t('pages.site.texts.wellGetBackYou')} icon="circle-check">
                <Button label={t('pages.site.texts.sendAnother')} severity="secondary" appearance="outline" onClick={() => setSent(false)} />
              </EmptyState>
            ) : (
              <form
                className="demo-site-form-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <TextField label={t('pages.site.texts.name')} placeholder={t('pages.site.texts.yourName')} value={f.name} onChange={(name) => setF({ ...f, name })} />
                <EmailField label={t('pages.site.texts.email')} placeholder={t('pages.site.texts.youEmailCom')} value={f.email} onChange={(email) => setF({ ...f, email })} />
                <PhoneField label={t('pages.site.texts.phone')} value={f.phone} onChange={(phone) => setF({ ...f, phone })} />
                <SelectField
                  label={t('pages.site.texts.subject')}
                  value={f.subject}
                  onChange={(subject) => setF({ ...f, subject })}
                  options={[
                    { value: 'orcamento', label: t('pages.site.texts.quote') },
                    { value: 'suporte', label: t('pages.site.texts.support2') },
                    { value: 'parcerias', label: t('pages.site.texts.partnerships') },
                    { value: 'outro', label: t('pages.site.texts.otherOption') },
                  ]}
                />
                <TextareaField className="demo-site-form-full" label={t('pages.site.texts.message')} placeholder={t('pages.site.texts.howCanWeHelp')} value={f.message} onChange={(message) => setF({ ...f, message })} />
                <div className="demo-site-form-foot">
                  <span>{t('pages.site.texts.sendingYouAgreePrivacy')}</span>
                  <Button label={t('pages.site.texts.sendMessage')} size="large" type="submit" />
                </div>
              </form>
            )}
          </Card>
          <aside className="demo-site-side" aria-label={t('pages.site.texts.otherChannels')}>
            <FeatureCard format="horizontal" icon="phone" eyebrow={t('pages.site.texts.phoneWhatsapp')} title="(11) 0000-0000" />
            <FeatureCard format="horizontal" icon="mail" eyebrow={t('pages.site.texts.email')} title={t('pages.site.texts.contatoSuamarcaCom')} />
            <FeatureCard format="horizontal" icon="map-pin" eyebrow={t('pages.site.texts.address')} title={t('pages.site.texts.n123ExampleStCity')} />
            <Image legendNode={t('pages.site.texts.map')} ratio="4 / 3" />
          </aside>
        </div>
      </SiteSection>
    </>
  );
}

/* ---------------- Legal pages (terms, privacy, cookies) ---------------- */

interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

/** Legal pages template: table of contents on the side, sample-text notice and numbered sections. */
function LegalPage({ current, title, update, intro, sections }: { current: string; title: string; update: string; intro: ReactNode; sections: LegalSection[] }) {
  const { t, tc } = useT();
  const numbered = sections.map((s, i) => ({ ...s, label: `${i + 1}. ${tc(s.title)}` }));
  return (
    <>
      <SitePageHeader current={current} title={title} description={t('pages.site.texts.lastUpdatedEffect', { update, update2: update })} />
      <SiteSection spacing="wide" label={t('pages.site.texts.text', { title })}>
        <div className="demo-site-terms">
          <aside className="demo-site-terms-toc">
            <TableOfContents items={numbered} />
          </aside>
          <ArticleContent className="demo-site-terms-text">
            <Alert
              severity="warning"
              title={t('pages.site.texts.sampleText')}
              message={t('pages.site.texts.templateShowPageReplace')}
            />
            {intro}
            {numbered.map((s) => (
              <section key={s.id} className="demo-site-legal-section" aria-labelledby={s.id}>
                <h2 id={s.id}>{tc(s.label)}</h2>
                {s.content}
              </section>
            ))}
          </ArticleContent>
        </div>
      </SiteSection>
    </>
  );
}

// takes the `t` of the caller: the text lives in the dictionary
const legalContact = (t: DemoTranslator['t']) => (
  <p>{t('pages.site.texts.questions2')}<a href="#/site/contact">{t('pages.site.texts.talkUs2')}</a>{t('pages.site.texts.writeContatoSuamarcaCom')}</p>
);

function Terms() {
  const { t, tc } = useT();
  return (
    <LegalPage
      current={t('pages.site.texts.termsUse2')}
      title={t('pages.site.texts.termsUse2')}
      update="05/11/2026"
      intro={
        <p>{t('pages.site.texts.theseTermsUseGovern')}<b>{tc(BRAND)}</b>{t('pages.site.texts.readCarefullyUsingAny')}</p>
      }
      sections={[
        {
          id: 'aceitacao',
          title: t('pages.site.texts.acceptanceTerms'),
          content: (
            <>
              <p>{t('pages.site.texts.creatingAccountUsingServices')}<a href="#/site/privacy">{t('pages.site.texts.privacyPolicy')}</a>{t('pages.site.texts.ifYouDoNot')}</p>
              <p>{t('pages.site.texts.anyoneUsingServicesBehalf')}</p>
            </>
          ),
        },
        {
          id: 'definicoes',
          title: t('pages.site.texts.definitions'),
          content: (
            <ul>
              <li>{rich(t('pages.site.texts.servicesWebsiteAppsEverything', { BRAND: tc(BRAND) }))}</li>
              <li>{rich(t('pages.site.texts.userPersonWhoAccesses'))}</li>
              <li>{rich(t('pages.site.texts.accountPersonalNonTransferable'))}</li>
            </ul>
          ),
        },
        {
          id: 'cadastro',
          title: t('pages.site.texts.registrationAccount'),
          content: (
            <>
              <p>{t('pages.site.texts.someFeaturesRequireCreating')}</p>
              <p>{t('pages.site.texts.ifYouNoticeAny', { BRAND: tc(BRAND) })}</p>
            </>
          ),
        },
        {
          id: 'uso',
          title: t('pages.site.texts.permittedUse'),
          content: (
            <>
              <p>{t('pages.site.texts.youAgreeUseServices')}</p>
              <ol>
                <li>{t('pages.site.texts.tryAccessAreasAccounts')}</li>
                <li>{t('pages.site.texts.sendIllegalOffensiveContent')}</li>
                <li>{t('pages.site.texts.copyResellExploitServices')}</li>
                <li>{t('pages.site.texts.useBotsProgramsOverload')}</li>
              </ol>
            </>
          ),
        },
        {
          id: 'pagamentos',
          title: t('pages.site.texts.paymentsCancellation'),
          content: (
            <>
              <p>{t('pages.site.texts.pricesPaymentMethodsTerms')}<a href="#/site/services">{t('pages.site.texts.servicesPlans')}</a>{t('pages.site.texts.pageSubscriptionsRenewAutomatically')}</p>
              <p>{t('pages.site.texts.youCanCancelWhenever')}</p>
            </>
          ),
        },
        {
          id: 'propriedade',
          title: t('pages.site.texts.intellectualProperty'),
          content: <p>{t('pages.site.texts.trademarksLogosTextsImages', { BRAND: tc(BRAND) })}</p>,
        },
        {
          id: 'dados',
          title: t('pages.site.texts.privacyPersonalData'),
          content: (
            <p>{t('pages.site.texts.weProcessPersonalData')}<a href="#/site/privacy">{t('pages.site.texts.privacyPolicy')}</a>{t('pages.site.texts.useCookiesCovered')}<a href="#/site/cookies">{t('pages.site.texts.cookiePolicy')}</a>.
            </p>
          ),
        },
        {
          id: 'responsabilidade',
          title: t('pages.site.texts.limitationLiability'),
          content: (
            <p>{t('pages.site.texts.weWorkKeepServices', { BRAND: tc(BRAND) })}</p>
          ),
        },
        {
          id: 'alteracoes',
          title: t('pages.site.texts.changesTheseTerms'),
          content: <p>{t('pages.site.texts.theseTermsMayChange')}</p>,
        },
        {
          id: 'foro',
          title: t('pages.site.texts.governingLawJurisdiction'),
          content: <p>{t('pages.site.texts.theseTermsFollowBrazilian')}</p>,
        },
        { id: 'contato', title: t('pages.site.texts.contact'), content: legalContact(t) },
      ]}
    />
  );
}

function Privacy() {
  const { t, tc } = useT();
  return (
    <LegalPage
      current={t('pages.site.texts.privacyPolicy')}
      title={t('pages.site.texts.privacyPolicy')}
      update="05/11/2026"
      intro={
        <p>{t('pages.site.texts.policyExplainsHow')}<b>{tc(BRAND)}</b>{t('pages.site.texts.collectsUsesStoresProtects')}</p>
      }
      sections={[
        {
          id: 'controlador',
          title: t('pages.site.texts.whoLooksAfterYour'),
          content: (
            <p>{t('pages.site.texts.controllerDataProcessedServices', { BRAND: tc(BRAND) })}</p>
          ),
        },
        {
          id: 'coleta',
          title: t('pages.site.texts.dataWeCollect'),
          content: (
            <ul>
              <li>{rich(t('pages.site.texts.youProvideNameEmail'))}</li>
              <li>{rich(t('pages.site.texts.usagePagesVisitedDate'))}</li>
              <li>{rich(t('pages.site.texts.paymentHandledPaymentMethod'))}</li>
            </ul>
          ),
        },
        {
          id: 'finalidade',
          title: t('pages.site.texts.whatWeUseData'),
          content: (
            <ol>
              <li>{t('pages.site.texts.provideContractedServicesSupport')}</li>
              <li>{t('pages.site.texts.sendMessagesAboutAccount')}</li>
              <li>{t('pages.site.texts.complyLegalObligationsSuch')}</li>
              <li>{t('pages.site.texts.keepServicesSecurePrevent')}</li>
            </ol>
          ),
        },
        {
          id: 'bases',
          title: t('pages.site.texts.legalBases'),
          content: <p>{t('pages.site.texts.weProcessDataBased')}</p>,
        },
        {
          id: 'compartilhamento',
          title: t('pages.site.texts.sharing'),
          content: <p>{t('pages.site.texts.weShareDataOnly')}</p>,
        },
        {
          id: 'guarda',
          title: t('pages.site.texts.storageSecurity'),
          content: <p>{t('pages.site.texts.weKeepDataLong')}</p>,
        },
        {
          id: 'direitos',
          title: t('pages.site.texts.yourRights'),
          content: (
            <>
              <p>{t('pages.site.texts.underLgpdYouCan')}</p>
              <ul>
                <li>{t('pages.site.texts.confirmationWeProcessYour')}</li>
                <li>{t('pages.site.texts.correctionIncompleteOutdatedData')}</li>
                <li>{t('pages.site.texts.deletionDataProcessedYour')}</li>
                <li>{t('pages.site.texts.portabilityAnotherProvider')}</li>
                <li>{t('pages.site.texts.informationAboutWhoWe')}</li>
              </ul>
              <blockquote>{t('pages.site.texts.exerciseYourRightsWrite')}</blockquote>
            </>
          ),
        },
        {
          id: 'cookies-privacidade',
          title: t('pages.site.texts.cookies'),
          content: (
            <p>{t('pages.site.texts.weUseCookiesMake')}<a href="#/site/cookies">{t('pages.site.texts.cookiePolicy')}</a>.
            </p>
          ),
        },
        {
          id: 'alteracoes-privacidade',
          title: t('pages.site.texts.changesPolicy'),
          content: <p>{t('pages.site.texts.policyMayChangeDate')}</p>,
        },
        { id: 'contato-privacidade', title: t('pages.site.texts.contact'), content: legalContact(t) },
      ]}
    />
  );
}

function Cookies() {
  const { t, tc } = useT();
  return (
    <LegalPage
      current={t('pages.site.texts.cookiePolicy')}
      title={t('pages.site.texts.cookiePolicy')}
      update="05/11/2026"
      intro={
        <p>{t('pages.site.texts.policyExplainsWhatCookies')}<b>{tc(BRAND)}</b>{t('pages.site.texts.usesHowYouCan')}<a href="#/site/privacy">{t('pages.site.texts.privacyPolicy')}</a>.
        </p>
      }
      sections={[
        {
          id: 'o-que-sao',
          title: t('pages.site.texts.whatCookies'),
          content: <p>{t('pages.site.texts.cookiesSmallFilesWebsite')}</p>,
        },
        {
          id: 'tipos',
          title: t('pages.site.texts.cookiesWeUse'),
          content: (
            <ul>
              <li>{rich(t('pages.site.texts.necessaryKeepSessionSecurity'))}</li>
              <li>{rich(t('pages.site.texts.performanceMeasureAggregateWhich'))}</li>
              <li>{rich(t('pages.site.texts.marketingShowMoreRelevant'))}</li>
            </ul>
          ),
        },
        {
          id: 'terceiros',
          title: t('pages.site.texts.thirdPartyCookies'),
          content: <p>{t('pages.site.texts.someAnalyticsAdvertisingTools')}</p>,
        },
        {
          id: 'controle',
          title: t('pages.site.texts.howControlCookies'),
          content: (
            <>
              <p>{t('pages.site.texts.youCanAcceptRefuse')}</p>
              <p>{t('pages.site.texts.youCanAlsoDelete')}</p>
            </>
          ),
        },
        {
          id: 'prazo',
          title: t('pages.site.texts.howLong'),
          content: <p>{t('pages.site.texts.sessionCookiesDisappearWhen')}</p>,
        },
        {
          id: 'alteracoes-cookies',
          title: t('pages.site.texts.changesPolicy'),
          content: <p>{t('pages.site.texts.policyMayChangeWhen')}</p>,
        },
        { id: 'contato-cookies', title: t('pages.site.texts.contact'), content: legalContact(t) },
      ]}
    />
  );
}
