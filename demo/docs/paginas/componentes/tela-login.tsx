import { Button } from '../../../../src';
import { Codigo } from '../../Codigo';
import { PaginaComponente } from '../../PaginaDoc';
import { useT } from '../../../i18n/useT';
import { rico } from '../../../i18n/rico';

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
      brand={{ name: 'Gestor', subtitle: 'Gestão comercial', logo: '/logo.svg' }}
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

export default function Pagina() {
  const { t } = useT();
  return (
    <PaginaComponente
      pagina="telaLogin"
      icone="log-in"
      componente="LoginScreen"
      importar={['type LoginIntro', 'type LoginCredentials', 'type LoginResult']}
      notas={
        <ul className="doc-lista">
          <li>{rico(t('docs.telaLogin.textos.todoOFluxoVem'))}</li>
          <li>{rico(t('docs.telaLogin.textos.identificadorEscolheOCampo'))}</li>
          <li>{rico(t('docs.telaLogin.textos.modeloFormularioTiraA'))}</li>
          <li>{t('docs.telaLogin.textos.ocupaAJanelaInteira')}</li>
        </ul>
      }
    >
      <p className="doc-p">{rico(t('docs.telaLogin.textos.aTelaOcupaA'))}</p>
      <div className="demo-linha">
        <Button label={t('docs.telaLogin.textos.abrirComApresentacao')} icon="log-in" onClick={() => (window.location.hash = '/login')} />
        <Button label={t('docs.telaLogin.textos.abrirSoOFormulario')} icon="lock" appearance="outline" onClick={() => (window.location.hash = '/login/simples')} />
      </div>
      <h3 className="doc-exemplo-titulo">{t('docs.telaLogin.textos.codigo')}</h3>
      <Codigo codigo={USO} />
    </PaginaComponente>
  );
}
