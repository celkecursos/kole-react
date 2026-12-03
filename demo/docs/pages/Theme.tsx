import { Button, ButtonGroup, usePreferences, type Density, type Theme } from '../../../src';
import { C, Code } from '../Code';
import { GuidePage, Section } from '../DocPage';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

type Token = { name: string; uso: string };
const COLORS = (t: DemoTranslator['t']): { group: string; tokens: Token[] }[] => ([
  {
    group: t('docs.theme.texts.brand'),
    tokens: [
      { name: '--navy', uso: t('docs.theme.texts.navySidebarBrand') },
      { name: '--brand', uso: t('docs.theme.texts.accentOrangeActiveItem') },
      { name: '--accent-fg', uso: t('docs.theme.texts.orangeText') },
    ],
  },
  {
    group: t('docs.theme.texts.action'),
    tokens: [
      { name: '--primary', uso: t('docs.theme.texts.buttonLinkFocus') },
      { name: '--primary-ink', uso: t('docs.theme.texts.hoverTextPrimaryBg') },
      { name: '--primary-bg', uso: t('docs.theme.texts.lightActionBackground') },
      { name: '--primary-bd', uso: t('docs.theme.texts.borderPrimaryBg') },
    ],
  },
  {
    group: t('docs.theme.texts.surfaces'),
    tokens: [
      { name: '--bg', uso: t('docs.theme.texts.pageBackground') },
      { name: '--surface', uso: t('docs.theme.texts.cardsPanels') },
      { name: '--surf-2', uso: t('docs.theme.texts.supportHeaderHover') },
      { name: '--surf-3', uso: t('docs.theme.texts.strongerSupport') },
      { name: '--border', uso: t('docs.theme.texts.borders') },
      { name: '--border-2', uso: t('docs.theme.texts.fieldBorders') },
    ],
  },
  {
    group: t('docs.theme.texts.text'),
    tokens: [
      { name: '--ink', uso: t('docs.theme.texts.mainText') },
      { name: '--t2', uso: t('docs.theme.texts.strongText') },
      { name: '--t3', uso: t('docs.theme.texts.supportingText') },
      { name: '--t4', uso: t('docs.theme.texts.labels') },
      { name: '--t5', uso: t('docs.theme.texts.placeholder') },
    ],
  },
  {
    group: t('docs.theme.texts.status'),
    tokens: [
      { name: '--success-solid', uso: t('docs.theme.texts.success') },
      { name: '--warning-solid', uso: t('docs.theme.texts.warning') },
      { name: '--danger-solid', uso: t('docs.theme.texts.error') },
      { name: '--info-solid', uso: t('docs.theme.texts.informational') },
    ],
  },
]);

const SIZES = (t: DemoTranslator['t']): Token[] => ([
  { name: '--r-field', uso: t('docs.theme.texts.fieldRadius') },
  { name: '--r-btn', uso: t('docs.theme.texts.radiusControlsAlerts') },
  { name: '--r-card', uso: t('docs.theme.texts.cardRadius') },
  { name: '--r-dialog', uso: t('docs.theme.texts.dialogRadius') },
  { name: '--d-h', uso: t('docs.theme.texts.controlHeightChangesDensity') },
  { name: '--d-gap', uso: t('docs.theme.texts.spaceBetweenFieldsChanges') },
  { name: '--fs-body', uso: t('docs.theme.texts.bodyText') },
  { name: '--fs-title', uso: t('docs.theme.texts.pageTitle') },
]);

const SWAP_BRAND = `/* in the app's CSS: the import order doesn't matter (kole lives in @layer kole) */
:root {
  --pri: #0f766e;
  --pri-ink: #115e59;
}
[data-theme='dark'] {
  --pri: #2dd4bf;
  --pri-ink: #5eead4;
}`;

const PREFERENCES = `import { usePreferences } from '@celke/kole-react';

function BotaoTema() {
  const { dark, toggleTheme } = usePreferences();
  return <Button icon={dark ? 'sun' : 'moon'} tooltip="Alternar theme" onClick={toggleTheme} />;
}`;

const THEMES = (t: DemoTranslator['t']): { id: Theme; label: string; icon: string }[] => ([
  { id: 'light', label: t('docs.theme.texts.light'), icon: 'sun' },
  { id: 'dark', label: t('docs.theme.texts.dark'), icon: 'moon' },
  { id: 'system', label: t('docs.theme.texts.system'), icon: 'settings' },
]);
const DENSITIES = (t: DemoTranslator['t']): { id: Density; label: string }[] => ([
  { id: 'compact', label: t('docs.theme.texts.compact') },
  { id: 'comfortable', label: t('docs.theme.texts.comfortable') },
  { id: 'spacious', label: t('docs.theme.texts.spacious') },
]);

export function ThemeDoc() {
  const { t } = useT();
  const { t: tx } = useT();
  const { theme: themeValue, density, setTheme, setDensity } = usePreferences();

  return (
    <GuidePage
      page="theme"
      icon="palette"
    >
      <Section id="try" title={t('docs.theme.sections.try')}>
        <p className="doc-p">{t('docs.theme.texts.samplesBelowReadTokens')}</p>
        <div className="demo-line">
          {/* the visual test compares the "system" theme with the dark reference: the checked button is the only difference */}
          <span data-visual-ignore>
            <ButtonGroup label={t('docs.theme.texts.theme')} appearance="outline" size="small">
              {THEMES(t).map((t) => (
                <Button key={t.id} label={t.label} icon={t.icon} pressed={themeValue === t.id} onClick={() => setTheme(t.id)} />
              ))}
            </ButtonGroup>
          </span>
          <ButtonGroup label={t('docs.theme.texts.density')} appearance="outline" size="small">
            {DENSITIES(t).map((d) => (
              <Button key={d.id} label={d.label} pressed={density === d.id} onClick={() => setDensity(d.id)} />
            ))}
          </ButtonGroup>
        </div>
      </Section>

      <Section id="colors" title={t('docs.theme.sections.colors')}>
        {COLORS(t).map((g) => (
          <div key={g.group} className="doc-tokens">
            <h3 className="doc-tokens-group">{g.group}</h3>
            <div className="doc-tokens-grid">
              {g.tokens.map((t) => (
                <div key={t.name} className="doc-token">
                  <span className="doc-token-swatch" style={{ background: `var(${t.name})` }} />
                  <span>
                    <C>{t.name}</C>
                    <span className="doc-token-use">{t.uso}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section id="sizes" title={t('docs.theme.sections.radiiDensityTypography')}>
        <div className="doc-tokens-grid">
          {SIZES(t).map((t) => (
            <div key={t.name} className="doc-token">
              <span className="doc-token-size" style={t.name.startsWith('--r-') ? { borderRadius: `var(${t.name})` } : undefined}>
                {t.name.startsWith('--fs-') ? <span style={{ fontSize: `var(${t.name})` }}>{tx('docs.theme.texts.aa')}</span> : null}
                {t.name.startsWith('--d-') ? <span className="doc-token-bar" style={{ height: `var(${t.name})` }} /> : null}
              </span>
              <span>
                <C>{t.name}</C>
                <span className="doc-token-use">{t.uso}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="doc-p">{rich(t('docs.theme.texts.fullListValuesBoth'))}</p>
      </Section>

      <Section id="brand" title={t('docs.theme.sections.changingBrandColor')}>
        <p className="doc-p">{t('docs.theme.texts.redefineTokensAppsCss')}</p>
        <Code language="css" code={SWAP_BRAND} />
      </Section>

      <Section id="preferences" title={t('docs.theme.sections.themeDensityApp')}>
        <p className="doc-p">{rich(t('docs.theme.texts.themeComesDataTheme'))}<C>{'<html>'}</C>{rich(t('docs.theme.texts.lightDarkSystemDensity'))}</p>
        <Code code={PREFERENCES} />
      </Section>
    </GuidePage>
  );
}
