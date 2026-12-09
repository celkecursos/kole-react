import { Fragment, StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './demo.css';
// tokens and base directly, as the app imports styles.css: package.json's `sideEffects` lets the
// bundler skip src/index.ts (and its CSS imports) in the demo build
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import { AppShell, UiProvider, useToast } from '../src';
import { FormPage } from './pages/OrderForm';
import { ListingPage } from './pages/Listing';
import { PanelPage } from './pages/Panel';
import { TablesPage } from './pages/Tables';
import { ButtonsTablePage } from './pages/ButtonsTable';
import { FieldsPage } from './pages/Fields';
import { AccessPage } from './pages/Access';
import { LoginPage } from './pages/Login';
import { INITIAL_PROFILE, ProfilePage, type ProfileData } from './pages/Profile';
import { UtilitiesPage } from './pages/Utilities';
import { AlertsPage } from './pages/ui/Alerts';
import { BadgesPage } from './pages/ui/Badges';
import { BREADCRUMB_TEMPLATES, BreadcrumbsPage } from './pages/ui/Breadcrumbs';
import { ButtonsPage } from './pages/ui/Buttons';
import { ButtonsGroupPage } from './pages/ui/ButtonGroups';
import { CardsPage } from './pages/ui/Cards';
import { DropdownsMenusPage } from './pages/ui/DropdownMenus';
import { ImagesPage } from './pages/ui/Images';
import { ListsPage } from './pages/ui/Lists';
import { NavigationTabsPage } from './pages/ui/NavigationTabs';
import { PopoversPage } from './pages/ui/Popovers';
import { ProgressPage } from './pages/ui/Progress';
import { SpinnersPage } from './pages/ui/Spinners';
import { DialogsPage } from './pages/ui/Dialogs';
import { NotificationsPage } from './pages/ui/Notifications';
import { PaginationsPage } from './pages/ui/Paginations';
import { ToastsPage } from './pages/ui/Toasts';
import { TooltipsPage } from './pages/ui/Tooltips';
import { TypographyPage } from './pages/ui/Typography';
import { AccordionsPage } from './pages/advanced/Accordions';
import { CarouselsPage } from './pages/advanced/Carousels';
import { DraggableCardsPage } from './pages/advanced/DraggableCards';
import { ModalsPage } from './pages/advanced/Modals';
import { RatingsPage } from './pages/advanced/Ratings';
import { WidgetsPage } from './pages/advanced/Widgets';
import { ChatsPage } from './pages/advanced/Chats';
import { AssistantPage } from './pages/advanced/Assistant';
import { ChartsPage } from './pages/advanced/Charts';
import { CalendarPage } from './pages/advanced/CalendarDemo';
import { KanbanPage } from './pages/apps/Kanban';
import { TasksPage } from './pages/apps/Tasks';
import { FinancePage, SeletorEspaco, ehFinancas } from './pages/solutions/finance/Finance';
import { ClmsPage, ClmsSwitcher, isClms } from './pages/solutions/clms/Clms';
import { ExamsPage, isExams } from './pages/solutions/exams/Exams';
import { ErrorPage } from './pages/Error';
import { SitePage } from './pages/site/Site';
import { version } from '../package.json';
import { NAV } from './nav';
import { translateNav } from './i18n/menu';
import { useT } from './i18n/useT';
import { usePreviewTranslation } from './docs/Example';
import { docsPage } from './docs/routes';
import { rich } from './i18n/rich';

function routeFromHash() {
  return window.location.hash.replace(/^#/, '') || '/';
}

function App() {
  const { t } = useT();
  const { t: tx } = useT();
  const [route, setRoute] = useState(routeFromHash);
  const [profile, setProfile] = useState<ProfileData>(INITIAL_PROFILE);
  // breadcrumb style chosen on the "Breadcrumb" page (remembered in the browser)
  const [breadcrumbTemplate, setBreadcrumbTemplate] = useState(() => {
    try {
      return localStorage.getItem('demo-template-breadcrumb') ?? 'padrao';
    } catch {
      return 'padrao';
    }
  });
  const changeBreadcrumbTemplate = (id: string) => {
    setBreadcrumbTemplate(id);
    try {
      localStorage.setItem('demo-template-breadcrumb', id);
    } catch {
      /* navegação privada: vale só nesta sessão */
    }
  };
  const toast = useToast();
  // the menu in the topbar picker's language: the breadcrumb and the Ctrl K search come from it
  const { language, tc } = useT();
  const nav = useMemo(() => translateNav(NAV, language), [language]);
  // pt-BR sample texts (data, composed labels, portals) in the chosen language, on every page
  usePreviewTranslation(language);

  useEffect(() => {
    const h = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  const navigate = (r: string) => {
    window.location.hash = r;
  };

  let page;
  if (route === '/docs' || route.startsWith('/docs/')) page = docsPage(route) ?? <PanelPage navigate={navigate} />;
  else if (route === '/') page = <PanelPage navigate={navigate} />;
  else if (route === '/orders') page = <ListingPage navigate={navigate} />;
  else if (route === '/orders/new' || route.startsWith('/orders/new/')) page = <FormPage route={route} navigate={navigate} />;
  else if (route === '/fields') page = <FieldsPage />;
  else if (route === '/utilities') page = <UtilitiesPage />;
  else if (route === '/ui/alerts') page = <AlertsPage />;
  else if (route === '/ui/badges') page = <BadgesPage />;
  else if (route === '/ui/buttons') page = <ButtonsPage />;
  else if (route === '/ui/button-groups') page = <ButtonsGroupPage />;
  else if (route === '/ui/cards') page = <CardsPage />;
  else if (route === '/ui/menus') page = <DropdownsMenusPage />;
  else if (route === '/ui/images') page = <ImagesPage />;
  else if (route === '/ui/lists') page = <ListsPage />;
  else if (route === '/ui/tabs') page = <NavigationTabsPage />;
  else if (route === '/ui/popovers') page = <PopoversPage />;
  else if (route === '/ui/progress') page = <ProgressPage />;
  else if (route === '/ui/spinners') page = <SpinnersPage />;
  else if (route === '/ui/dialogs') page = <DialogsPage />;
  else if (route === '/ui/notifications') page = <NotificationsPage />;
  else if (route === '/ui/pagination') page = <PaginationsPage />;
  else if (route === '/ui/toasts') page = <ToastsPage />;
  else if (route === '/ui/tooltips') page = <TooltipsPage />;
  else if (route === '/ui/typography') page = <TypographyPage />;
  else if (route === '/advanced/accordions') page = <AccordionsPage />;
  else if (route === '/advanced/carousel') page = <CarouselsPage />;
  else if (route === '/advanced/draggable-cards') page = <DraggableCardsPage />;
  else if (route === '/advanced/modals') page = <ModalsPage />;
  else if (route === '/advanced/ratings') page = <RatingsPage />;
  else if (route === '/advanced/widgets') page = <WidgetsPage />;
  else if (route === '/advanced/chats') page = <ChatsPage />;
  else if (route === '/advanced/assistant') page = <AssistantPage />;
  else if (route === '/advanced/charts') page = <ChartsPage />;
  else if (route === '/advanced/calendar') page = <CalendarPage />;
  else if (route === '/apps/kanban' || route.startsWith('/apps/kanban/')) page = <KanbanPage route={route} navigate={navigate} />;
  else if (route === '/apps/tasks') page = <TasksPage />;
  else if (ehFinancas(route)) page = <FinancePage route={route} navigate={navigate} />;
  else if (isClms(route)) page = <ClmsPage route={route} navigate={navigate} />;
  else if (isExams(route)) page = <ExamsPage route={route} navigate={navigate} />;
  else if (route === '/ui/breadcrumb') page = <BreadcrumbsPage currentTemplate={breadcrumbTemplate} onTemplateChange={changeBreadcrumbTemplate} navigate={navigate} />;
  else if (route === '/profile' || route.startsWith('/profile/'))
    page = <ProfilePage route={route} navigate={navigate} profile={profile} onSave={setProfile} />;
  else if (route === '/tables/buttons') page = <ButtonsTablePage />;
  else if (route.startsWith('/tables/')) page = <TablesPage table={route.slice('/tables/'.length)} />;
  else page = <PanelPage navigate={navigate} />;

  // the login screen takes the whole window, outside the system frame
  if (route === '/login' || route === '/login/simple')
    return <LoginPage key={route} navigate={navigate} template={route === '/login' ? 'content' : 'form'} />;
  // sign-up, forgot password and new password: the same frame as the login, with their own form
  if (route === '/login/register' || route === '/login/forgot-password' || route === '/login/reset-password')
    return <AccessPage key={route} navigate={navigate} mode={route === '/login/register' ? 'register' : route === '/login/forgot-password' ? 'forgot' : 'reset'} />;
  // the public website has its own frame (SiteShell), outside the system's
  if (route === '/site' || route.startsWith('/site/')) return <SitePage route={route} navigate={navigate} />;
  // error pages also take the whole window
  if (route === '/error/401' || route === '/error/404' || route === '/error/500')
    return <ErrorPage code={route.slice('/error/'.length) as '401' | '404' | '500'} navigate={navigate} />;

  return (
    <AppShell
      brand={{ name: 'Celke', subtitle: t('pages.frame.texts.adminPanel') }}
      nav={nav}
      currentRoute={route}
      // language picker in the topbar: the library texts and the demo menu (demo/i18n)
      languages={['pt-BR', 'en', 'es']}
      // in finances, the top switches between personal and company
      context={ehFinancas(route) ? <SeletorEspaco /> : isClms(route) ? <ClmsSwitcher route={route} navigate={navigate} /> : undefined}
      onNavigate={navigate}
      breadcrumbTemplate={BREADCRUMB_TEMPLATES.find((m) => m.id === breadcrumbTemplate)?.template}
      user={{ name: profile.name, role: tc(profile.role), photo: profile.photo }}
      userMenu={[
        { id: 'perfil', label: t('pages.frame.texts.myProfile'), icon: 'user' },
        { id: 'senha', label: t('pages.frame.texts.changePassword'), icon: 'key' },
        { id: 'sair', label: t('pages.frame.texts.signOut'), icon: 'log-out', destructive: true, dividerBefore: true },
      ]}
      onUserMenuSelect={(id) => {
        if (id === 'perfil') navigate('/profile');
        else if (id === 'senha') navigate('/profile/password');
        else if (id === 'sair') navigate('/login');
      }}
      notifications={[
        { id: '1', title: t('pages.frame.texts.paymentConfirmed'), description: t('pages.frame.texts.orderPed20260042'), time: 'há 5 min', unread: true, icon: 'wallet' },
        { id: '2', title: t('pages.frame.texts.newCustomerRegistered'), time: 'há 1 h', icon: 'user-plus' },
      ]}
      onNotificationSelect={(id) => toast.info(t('pages.frame.texts.notification', { id }))}
      devMenu={[{ id: 'cache', label: t('pages.frame.texts.clearCache'), icon: 'refresh-cw' }]}
      onDevMenuSelect={() => toast.success(t('pages.frame.texts.cacheCleared'))}
      environment={{ label: t('pages.frame.texts.staging'), severity: 'warning' }}
      // the package version, read from package.json: follows each release
      version={`v${version}`}
      footer={
        <>
          <span>{t('pages.frame.texts.n2026CelkeMitLicense')}</span>
          <span>{rich(t('pages.frame.texts.createdCesarSzpak'))}</span>
        </>
      }
      sidebarFooter={<span className="kl-hide-collapsed">{t('pages.frame.texts.celkeKole')}</span>}
      onSearch={(t) => toast.info(tx('pages.frame.texts.search'), t || tx('pages.frame.texts.empty'))}
    >
      {/* key: switching the language remounts the page, so its texts start in pt-BR and get translated */}
      <Fragment key={language}>{page}</Fragment>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UiProvider>
      <App />
    </UiProvider>
  </StrictMode>,
);
