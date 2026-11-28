import { Button, ErrorScreen } from '../../src';
import { useT, type TradutorDemo } from '../i18n/useT';

const MARCA = (t: TradutorDemo['t']) => ({ name: t('paginas.erro.textos.gestor'), subtitle: t('paginas.erro.textos.gestaoComercial') });

export function PaginaErro({ codigo, navegar }: { codigo: '401' | '404' | '500'; navegar: (rota: string) => void }) {
  const { t, tc } = useT();
  const inicio = <Button label={t('paginas.erro.textos.voltarAoInicio')} icon="house" format="rectangle" onClick={() => navegar('/')} />;

  if (codigo === '401')
    return (
      <ErrorScreen
        brand={MARCA(t)}
        code={401}
        icon="lock"
        color="warning"
        title={t('paginas.erro.textos.acessoNaoAutorizado')}
        description={<p>{tc('Você precisa entrar no sistema para ver esta página. Se já entrou, a sua sessão pode ter expirado.')}</p>}
        actions={
          <>
            <Button label={t('paginas.erro.textos.entrar')} icon="log-in" format="rectangle" onClick={() => navegar('/login')} />
            <Button label={t('paginas.erro.textos.voltarAoInicio')} icon="house" appearance="outline" format="rectangle" onClick={() => navegar('/')} />
          </>
        }
      />
    );

  if (codigo === '500')
    return (
      <ErrorScreen
        brand={MARCA(t)}
        code={500}
        icon="triangle-alert"
        color="danger"
        title={t('paginas.erro.textos.algoDeuErradoDo')}
        description={<p>{tc('Tivemos um problema inesperado no servidor. Nada que você fez causou isso. Tente de novo em instantes.')}</p>}
        actions={
          <>
            <Button label={t('paginas.erro.textos.tentarDeNovo')} icon="refresh-cw" format="rectangle" onClick={() => window.location.reload()} />
            <Button label={t('paginas.erro.textos.voltarAoInicio')} icon="house" appearance="outline" format="rectangle" onClick={() => navegar('/')} />
          </>
        }
        detail={t('paginas.erro.textos.codigoDoIncidente7f3a')}
      />
    );

  return (
    <ErrorScreen
      brand={MARCA(t)}
      code={404}
      icon="search"
      title={t('paginas.erro.textos.paginaNaoEncontrada')}
      description={<p>{tc('Ops! A página que você procura não existe ou mudou de endereço. Confira o endereço digitado ou volte ao início.')}</p>}
      actions={
        <>
          {inicio}
          <Button label={t('paginas.erro.textos.voltarAPaginaAnterior')} icon="arrow-left" appearance="outline" format="rectangle" onClick={() => window.history.back()} />
        </>
      }
    />
  );
}
