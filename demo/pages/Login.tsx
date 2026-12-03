import { LoginScreen, isEmail, useToast, type LoginIntro } from '../../src';
import { version } from '../../package.json';
import { useT, type DemoTranslator } from '../i18n/useT';

/** Panel illustration: revenue over time (decorative). */
function RevenueChart() {
  const { t } = useT();
  return (
    <div className="demo-login-chart" aria-hidden="true">
      <div className="demo-login-chart-head">
        <span>{t('pages.login.texts.revenueLast7Months')}</span>
        <span className="demo-login-chart-var">+12,4%</span>
      </div>
      <svg viewBox="0 0 300 90">
        <defs>
          <linearGradient id="demo-login-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 72 L50 64 L100 67 L150 50 L200 46 L250 30 L300 18 L300 90 L0 90 Z" fill="url(#demo-login-area)" />
        <path d="M0 72 L50 64 L100 67 L150 50 L200 46 L250 30 L300 18" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="300" cy="18" r="4" fill="var(--brand-light)" />
      </svg>
    </div>
  );
}

const INTRO = (t: DemoTranslator['t']): LoginIntro => ({
  tagline: t('pages.login.texts.salesPlatform'),
  title: t('pages.login.texts.salesStockCustomersOne'),
  description: t('pages.login.texts.registerOrdersTrackPayments'),
  highlights: [
    { icon: 'shopping-cart', text: t('pages.login.texts.ordersProductsCustomersOrganized') },
    { icon: 'chart-line', text: t('pages.login.texts.revenueAverageTicketUp') },
    { icon: 'shield', text: t('pages.login.texts.secureAccessTwoStep') },
  ],
  extra: <RevenueChart />,
});

/** Sample login screen. Password "123456" asks for the code; code "123456" signs in. */
export function LoginPage({ navigate, template }: { navigate: (r: string) => void; template: 'content' | 'form' }) {
  const { t, tc } = useT();
  const toast = useToast();
  return (
    <LoginScreen
      variant={template}
      intro={INTRO(t)}
      brand={{ name: 'Celke', subtitle: t('pages.login.texts.adminPanel') }}
      environment={{ label: t('pages.login.texts.staging'), severity: 'warning' }}
      identifier="email"
      // demo: already filled in, so the sign-in (and the code) can be tried right away
      defaultUser="demo@exemplo.com"
      defaultPassword="123456"
      description={t('pages.login.texts.useAnyValidEmail')}
      codeInstruction={t('pages.login.texts.demoCodeInstruction')}
      onLogin={async ({ user, password }) => {
        await new Promise((r) => setTimeout(r, 700));
        if (!isEmail(user)) return { error: t('pages.login.texts.invalidEmail') };
        if (password === '123456') return 'code';
        if (password.length < 4) return { error: t('pages.login.texts.wrongEmailPassword') };
        toast.success(t('pages.login.texts.welcomeBack'));
        navigate('/');
      }}
      onCodeConfirm={async (code, trust) => {
        await new Promise((r) => setTimeout(r, 600));
        if (code !== '123456') return { error: t('pages.login.texts.wrongCodeCheckApp') };
        toast.success(t('pages.login.texts.welcomeBack'), trust ? t('pages.login.texts.deviceWasMarkedTrusted') : undefined);
        navigate('/');
      }}
      passwordLink={
        <a href="#/login/forgot-password">{t('pages.login.texts.iForgotMyPassword')}</a>
      }
      actions={
        <>
          <a href={template === 'content' ? '#/login/simple' : '#/login'}>
            {template === 'content' ? tc('Ver modelo só com formulário') : tc('Ver modelo com conteúdo')}
          </a>
          <a href="#/login/register">{t('pages.login.texts.createAnAccount')}</a>
          <a href="#/">{t('pages.login.texts.backDashboard')}</a>
        </>
      }
      footer={`Celke Kole · v${version}`}
    />
  );
}
