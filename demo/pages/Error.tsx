import { Button, ErrorScreen } from '../../src';
import { useT, type DemoTranslator } from '../i18n/useT';

const BRAND = (t: DemoTranslator['t']) => ({ name: t('pages.error.texts.gestor'), subtitle: t('pages.error.texts.salesManagement') });

export function ErrorPage({ code, navigate }: { code: '401' | '404' | '500'; navigate: (route: string) => void }) {
  const { t, tc } = useT();
  const start = <Button label={t('pages.error.texts.backHome')} icon="house" format="rectangle" onClick={() => navigate('/')} />;

  if (code === '401')
    return (
      <ErrorScreen
        brand={BRAND(t)}
        code={401}
        icon="lock"
        color="warning"
        title={t('pages.error.texts.unauthorizedAccess')}
        description={<p>{tc('Você precisa entrar no sistema para ver esta página. Se já entrou, a sua sessão pode ter expirado.')}</p>}
        actions={
          <>
            <Button label={t('pages.error.texts.sign')} icon="log-in" format="rectangle" onClick={() => navigate('/login')} />
            <Button label={t('pages.error.texts.backHome')} icon="house" appearance="outline" format="rectangle" onClick={() => navigate('/')} />
          </>
        }
      />
    );

  if (code === '500')
    return (
      <ErrorScreen
        brand={BRAND(t)}
        code={500}
        icon="triangle-alert"
        color="danger"
        title={t('pages.error.texts.somethingWentWrongOur')}
        description={<p>{tc('Tivemos um problema inesperado no servidor. Nada que você fez causou isso. Tente de novo em instantes.')}</p>}
        actions={
          <>
            <Button label={t('pages.error.texts.tryAgain')} icon="refresh-cw" format="rectangle" onClick={() => window.location.reload()} />
            <Button label={t('pages.error.texts.backHome')} icon="house" appearance="outline" format="rectangle" onClick={() => navigate('/')} />
          </>
        }
        detail={t('pages.error.texts.incidentCode7f3a2c91')}
      />
    );

  return (
    <ErrorScreen
      brand={BRAND(t)}
      code={404}
      icon="search"
      title={t('pages.error.texts.pageNotFound')}
      description={<p>{tc('Ops! A página que você procura não existe ou mudou de endereço. Confira o endereço digitado ou volte ao início.')}</p>}
      actions={
        <>
          {start}
          <Button label={t('pages.error.texts.backPreviousPage')} icon="arrow-left" appearance="outline" format="rectangle" onClick={() => window.history.back()} />
        </>
      }
    />
  );
}
