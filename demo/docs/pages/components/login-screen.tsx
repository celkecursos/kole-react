import { Button } from '../../../../src';
import { Code } from '../../Code';
import { ComponentPage } from '../../DocPage';
import { useT } from '../../../i18n/useT';
import { rich } from '../../../i18n/rich';

const USO = `import { LoginScreen, type LoginIntro } from '@celke/kole-react';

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
      identifier="email"
      // return nothing (signed in), 'code' (ask for the 6-digit code) or { error }
      onLogin={async ({ user, password }) => {
        const r = await api.login(user, password);
        if (r.status === 401) return { error: 'E-mail ou senha incorretos.' };
        if (r.precisaCodigo) return 'code';
        entrar();
      }}
      onCodeConfirm={async (code, trustDevice) => {
        const r = await api.confirmar(code, trustDevice);
        if (!r.success) return { error: 'Código incorreto.' };
        entrar();
      }}
      passwordLink={<a href="/forgot-password">Esqueci minha senha</a>}
    />
  );
}`;

const CADASTRO = `<LoginScreen
  brand={{ name: 'Celke', subtitle: 'Área do aluno' }}
  variant="form"
  title="Criar conta"
  description="Preencha seus dados para acessar os cursos."
  actions={<a href="/login">Já tenho conta</a>}
>
  <form className="kl-login-form" onSubmit={cadastrar} noValidate>
    <TextField label="Nome" required value={nome} onChange={setNome} />
    <EmailField label="E-mail" required value={email} onChange={setEmail} />
    <PasswordField label="Senha" strength required value={senha} onChange={setSenha} />
    <Button type="submit" label="Criar conta" icon="user-plus" block />
  </form>
</LoginScreen>`;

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
          <li>{rich(t('docs.loginScreen.texts.childrenOwnForm'))}</li>
          <li>{t('docs.loginScreen.texts.fillsWholeWindowOutside')}</li>
        </ul>
      }
    >
      <p className="doc-p">{rich(t('docs.loginScreen.texts.screenFillsWholeWindow'))}</p>
      <div className="demo-line">
        <Button label={t('docs.loginScreen.texts.openPresentation')} icon="log-in" onClick={() => (window.location.hash = '/login')} />
        <Button label={t('docs.loginScreen.texts.openFormOnly')} icon="lock" appearance="outline" onClick={() => (window.location.hash = '/login/simple')} />
        <Button label={t('docs.loginScreen.texts.openSignUp')} icon="user-plus" appearance="outline" onClick={() => (window.location.hash = '/login/register')} />
      </div>
      <h3 className="doc-example-title">{t('docs.loginScreen.texts.code')}</h3>
      <Code code={USO} />
      <h3 className="doc-example-title">{t('docs.loginScreen.texts.ownFormCode')}</h3>
      <Code code={CADASTRO} />
    </ComponentPage>
  );
}
