import { LoginScreen, isCpf, useToast, type LoginIntro } from '../../src';
import { useT, type TradutorDemo } from '../i18n/useT';

/** Ilustração do painel: evolução do faturamento (decorativa). */
function GraficoFaturamento() {
  const { t } = useT();
  return (
    <div className="demo-login-grafico" aria-hidden="true">
      <div className="demo-login-grafico-cab">
        <span>{t('paginas.login.textos.faturamentoUltimos7Meses')}</span>
        <span className="demo-login-grafico-var">+12,4%</span>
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

const APRESENTACAO = (t: TradutorDemo['t']): LoginIntro => ({
  tagline: t('paginas.login.textos.plataformaComercial'),
  title: t('paginas.login.textos.vendasEstoqueEClientes'),
  description: t('paginas.login.textos.cadastrePedidosAcompanhePagamentos'),
  highlights: [
    { icon: 'shopping-cart', text: t('paginas.login.textos.pedidosProdutosEClientes') },
    { icon: 'chart-line', text: t('paginas.login.textos.faturamentoETicketMedio') },
    { icon: 'shield', text: t('paginas.login.textos.acessoSeguroComVerificacao') },
  ],
  extra: <GraficoFaturamento />,
});

/** Tela de login de exemplo. Senha "123456" pede o código; código "123456" entra. */
export function PaginaLogin({ navegar, modelo }: { navegar: (r: string) => void; modelo: 'content' | 'form' }) {
  const { t, tc } = useT();
  const toast = useToast();
  return (
    <LoginScreen
      variant={modelo}
      intro={APRESENTACAO(t)}
      brand={{ name: tc('Gestor'), subtitle: t('paginas.login.textos.gestaoComercial') }}
      environment={{ label: t('paginas.login.textos.homologacao'), severity: 'warning' }}
      description={t('paginas.login.textos.useQualquerCpfValido')}
      onLogin={async ({ user: usuario, password: senha }) => {
        await new Promise((r) => setTimeout(r, 700));
        if (!isCpf(usuario)) return { error: t('paginas.login.textos.cpfInvalido') };
        if (senha === '123456') return 'code';
        if (senha.length < 4) return { error: t('paginas.login.textos.cpfOuSenhaIncorretos') };
        toast.success(t('paginas.login.textos.bemVindaDeVolta'));
        navegar('/');
      }}
      onCodeConfirm={async (codigo, confiar) => {
        await new Promise((r) => setTimeout(r, 600));
        if (codigo !== '123456') return { error: t('paginas.login.textos.codigoIncorretoConfiraNo') };
        toast.success(t('paginas.login.textos.bemVindaDeVolta'), confiar ? t('paginas.login.textos.esteDispositivoFoiMarcado') : undefined);
        navegar('/');
      }}
      passwordLink={
        <a href="#/login" onClick={(e) => (e.preventDefault(), toast.info(t('paginas.login.textos.recuperacaoDeSenha')))}>{t('paginas.login.textos.esqueciMinhaSenha')}</a>
      }
      actions={
        <>
          <a href={modelo === 'content' ? '#/login/simples' : '#/login'}>
            {modelo === 'content' ? tc('Ver modelo só com formulário') : tc('Ver modelo com conteúdo')}
          </a>
          <a href="#/">{t('paginas.login.textos.voltarAoPainel')}</a>
        </>
      }
      footer="Celke Kole · v0.1.0"
    />
  );
}
