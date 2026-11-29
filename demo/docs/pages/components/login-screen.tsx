import { Button } from '../../../../src';
import { Code } from '../../Code';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

const USO = `import { LoginScreen, isCpf, type LoginIntro } from '@celke/kole-react';

const APRESENTACAO: LoginIntro = {
  tagline: 'Plataforma comercial',
  title: 'Vendas, estoque e clientes num só lugar.',
  highlights: [
    { icon: 'shopping-cart', text: 'Pedidos, produtos e clientes organizados' },
    { icon: 'shield', text: 'Acesso seguro com verificação em duas etapas' },
  ],
};

export function Login({ entrar }: { entrar: () => void }) {
  return (
    <LoginScreen
      brand={{ name: 'Celke', subtitle: 'Painel administrativo', logo: '/logo.svg' }}
      intro={APRESENTACAO}
      identifier="cpf"
      // devolva nada (entrou), 'code' (pedir o código from 6 dígitos) ou { error }
      onLogin={async ({ user, password }) => {
        const r = await api.login(user, password);
        if (r.status === 401) return { error: 'CPF ou password incorretos.' };
        if (r.precisaCodigo) return 'code';
        entrar();
      }}
      onCodeConfirm={async (code, trustDevice) => {
        const r = await api.confirmar(code, trustDevice);
        if (!r.success) return { error: 'Código incorreto.' };
        entrar();
      }}
      passwordLink={<a href="/recuperar-senha">Esqueci minha password</a>}
    />
  );
}`;

export default function Page() {
  const { t } = useT();
  return (
    <ComponentPage
      page="loginScreen"
      icon="log-in"
      component="LoginScreen"
      importValue={['type LoginIntro', 'type LoginCredentials', 'type LoginResult']}
      notes={
        <ul className="doc-list">
          <li>{rich(t('docs.loginScreen.texts.wholeFlowComesWhat'))}</li>
          <li>{rich(t('docs.loginScreen.texts.identifierPicksUserField'))}</li>
          <li>{rich(t('docs.loginScreen.texts.variantFormRemovesPresentation'))}</li>
          <li>{t('docs.loginScreen.texts.fillsWholeWindowOutside')}</li>
        </ul>
      }
    >
      <p className="doc-p">{rich(t('docs.loginScreen.texts.screenFillsWholeWindow'))}</p>
      <div className="demo-line">
        <Button label={t('docs.loginScreen.texts.openPresentation')} icon="log-in" onClick={() => (window.location.hash = '/login')} />
        <Button label={t('docs.loginScreen.texts.openFormOnly')} icon="lock" appearance="outline" onClick={() => (window.location.hash = '/login/simple')} />
      </div>
      <h3 className="doc-example-title">{t('docs.loginScreen.texts.code')}</h3>
      <Code code={USO} />
    </ComponentPage>
  );
}
