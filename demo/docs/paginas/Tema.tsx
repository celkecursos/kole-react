import { Button, ButtonGroup, usePreferences, type Density, type Theme } from '../../../src';
import { C, Codigo } from '../Codigo';
import { PaginaGuia, Secao } from '../PaginaDoc';
import { useT, type TradutorDemo } from '../../i18n/useT';
import { rico } from '../../i18n/rico';

type Token = { nome: string; uso: string };
const CORES = (t: TradutorDemo['t']): { grupo: string; tokens: Token[] }[] => ([
  {
    grupo: t('docs.tema.textos.marca'),
    tokens: [
      { nome: '--navy', uso: t('docs.tema.textos.marinhoDaSidebarE') },
      { nome: '--brand', uso: t('docs.tema.textos.laranjaDeDestaqueItem') },
      { nome: '--accent-fg', uso: t('docs.tema.textos.laranjaComoTexto') },
    ],
  },
  {
    grupo: t('docs.tema.textos.acao'),
    tokens: [
      { nome: '--primary', uso: t('docs.tema.textos.botaoLinkFoco') },
      { nome: '--primary-ink', uso: t('docs.tema.textos.hoverETextoSobre') },
      { nome: '--primary-bg', uso: t('docs.tema.textos.fundoClaroDeAcao') },
      { nome: '--primary-bd', uso: t('docs.tema.textos.bordaSobrePriBg') },
    ],
  },
  {
    grupo: t('docs.tema.textos.superficies'),
    tokens: [
      { nome: '--bg', uso: t('docs.tema.textos.fundoDaPagina') },
      { nome: '--surface', uso: t('docs.tema.textos.cardsEPaineis') },
      { nome: '--surf-2', uso: t('docs.tema.textos.apoioCabecalhoHover') },
      { nome: '--surf-3', uso: t('docs.tema.textos.apoioMaisForte') },
      { nome: '--border', uso: t('docs.tema.textos.bordas') },
      { nome: '--border-2', uso: t('docs.tema.textos.bordasDeCampo') },
    ],
  },
  {
    grupo: t('docs.tema.textos.texto'),
    tokens: [
      { nome: '--ink', uso: t('docs.tema.textos.textoPrincipal') },
      { nome: '--t2', uso: t('docs.tema.textos.textoForte') },
      { nome: '--t3', uso: t('docs.tema.textos.textoDeApoio') },
      { nome: '--t4', uso: t('docs.tema.textos.rotulos') },
      { nome: '--t5', uso: t('docs.tema.textos.placeholder') },
    ],
  },
  {
    grupo: t('docs.tema.textos.status'),
    tokens: [
      { nome: '--success-solid', uso: t('docs.tema.textos.sucesso') },
      { nome: '--warning-solid', uso: t('docs.tema.textos.atencao') },
      { nome: '--danger-solid', uso: t('docs.tema.textos.erro') },
      { nome: '--info-solid', uso: t('docs.tema.textos.informativo') },
    ],
  },
]);

const MEDIDAS = (t: TradutorDemo['t']): Token[] => ([
  { nome: '--r-field', uso: t('docs.tema.textos.raioDeCampo') },
  { nome: '--r-btn', uso: t('docs.tema.textos.raioDeControlesE') },
  { nome: '--r-card', uso: t('docs.tema.textos.raioDeCard') },
  { nome: '--r-dialog', uso: t('docs.tema.textos.raioDeDialogo') },
  { nome: '--d-h', uso: t('docs.tema.textos.alturaDeControleMuda') },
  { nome: '--d-gap', uso: t('docs.tema.textos.espacoEntreCamposMuda') },
  { nome: '--fs-body', uso: t('docs.tema.textos.corpoDeTexto') },
  { nome: '--fs-title', uso: t('docs.tema.textos.tituloDePagina') },
]);

const TROCAR_MARCA = `/* no CSS do app: a ordem dos imports não importa (o kole fica em @layer kole) */
:root {
  --pri: #0f766e;
  --pri-ink: #115e59;
}
[data-theme='dark'] {
  --pri: #2dd4bf;
  --pri-ink: #5eead4;
}`;

const PREFERENCIAS = `import { usePreferences } from '@celke/kole-react';

function BotaoTema() {
  const { dark, toggleTheme } = usePreferences();
  return <Button icon={dark ? 'sun' : 'moon'} tooltip="Alternar theme" onClick={toggleTheme} />;
}`;

const TEMAS = (t: TradutorDemo['t']): { id: Theme; rotulo: string; icone: string }[] => ([
  { id: 'light', rotulo: t('docs.tema.textos.claro'), icone: 'sun' },
  { id: 'dark', rotulo: t('docs.tema.textos.escuro'), icone: 'moon' },
  { id: 'system', rotulo: t('docs.tema.textos.sistema'), icone: 'settings' },
]);
const DENSIDADES = (t: TradutorDemo['t']): { id: Density; rotulo: string }[] => ([
  { id: 'compact', rotulo: t('docs.tema.textos.compacta') },
  { id: 'comfortable', rotulo: t('docs.tema.textos.confortavel') },
  { id: 'spacious', rotulo: t('docs.tema.textos.espacosa') },
]);

export function DocTema() {
  const { t } = useT();
  const { t: tx } = useT();
  const { theme: tema, density: densidade, setTheme: definirTema, setDensity: definirDensidade } = usePreferences();

  return (
    <PaginaGuia
      pagina="tema"
      icone="palette"
    >
      <Secao id="experimente" titulo={t('docs.tema.secoes.experimente')}>
        <p className="doc-p">{t('docs.tema.textos.asAmostrasAbaixoLeem')}</p>
        <div className="demo-linha">
          {/* the visual test compares the "system" theme with the dark reference: the checked button is the only difference */}
          <span data-visual-ignorar>
            <ButtonGroup label={t('docs.tema.textos.tema')} appearance="outline" size="small">
              {TEMAS(t).map((t) => (
                <Button key={t.id} label={t.rotulo} icon={t.icone} pressed={tema === t.id} onClick={() => definirTema(t.id)} />
              ))}
            </ButtonGroup>
          </span>
          <ButtonGroup label={t('docs.tema.textos.densidade')} appearance="outline" size="small">
            {DENSIDADES(t).map((d) => (
              <Button key={d.id} label={d.rotulo} pressed={densidade === d.id} onClick={() => definirDensidade(d.id)} />
            ))}
          </ButtonGroup>
        </div>
      </Secao>

      <Secao id="cores" titulo={t('docs.tema.secoes.cores')}>
        {CORES(t).map((g) => (
          <div key={g.grupo} className="doc-tokens">
            <h3 className="doc-tokens-grupo">{g.grupo}</h3>
            <div className="doc-tokens-grade">
              {g.tokens.map((t) => (
                <div key={t.nome} className="doc-token">
                  <span className="doc-token-amostra" style={{ background: `var(${t.nome})` }} />
                  <span>
                    <C>{t.nome}</C>
                    <span className="doc-token-uso">{t.uso}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Secao>

      <Secao id="medidas" titulo={t('docs.tema.secoes.medidas')}>
        <div className="doc-tokens-grade">
          {MEDIDAS(t).map((t) => (
            <div key={t.nome} className="doc-token">
              <span className="doc-token-medida" style={t.nome.startsWith('--r-') ? { borderRadius: `var(${t.nome})` } : undefined}>
                {t.nome.startsWith('--fs-') ? <span style={{ fontSize: `var(${t.nome})` }}>{tx('docs.tema.textos.aa')}</span> : null}
                {t.nome.startsWith('--d-') ? <span className="doc-token-barra" style={{ height: `var(${t.nome})` }} /> : null}
              </span>
              <span>
                <C>{t.nome}</C>
                <span className="doc-token-uso">{t.uso}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="doc-p">{rico(t('docs.tema.textos.aListaCompletaCom'))}</p>
      </Secao>

      <Secao id="marca" titulo={t('docs.tema.secoes.marca')}>
        <p className="doc-p">{t('docs.tema.textos.redefinaOsTokensNo')}</p>
        <Codigo linguagem="css" codigo={TROCAR_MARCA} />
      </Secao>

      <Secao id="preferencias" titulo={t('docs.tema.secoes.preferencias')}>
        <p className="doc-p">{rico(t('docs.tema.textos.oTemaVemDo'))}<C>{'<html>'}</C>{rico(t('docs.tema.textos.lightDarkOuSystem'))}</p>
        <Codigo codigo={PREFERENCIAS} />
      </Secao>
    </PaginaGuia>
  );
}
