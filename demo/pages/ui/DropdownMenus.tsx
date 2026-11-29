import { useState } from 'react';
import {
  Button,
  PageHeader,
  EmailField,
  CheckboxField,
  PasswordField,
  DropdownMenu,
  useToast,
  type DropdownMenuItem,
  type ButtonSeverity,
} from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const ACTIONS = (t: DemoTranslator['t']): DropdownMenuItem[] => ([
  { id: 'acao', label: t('pages.menus.texts.action') },
  { id: 'outra', label: t('pages.menus.texts.anotherAction') },
  { id: 'mais', label: t('pages.menus.texts.somethingElse') },
]);

const SEPARATE_ACTIONS = (t: DemoTranslator['t']): DropdownMenuItem[] => ([...ACTIONS(t), { type: 'divider' }, { id: 'separado', label: t('pages.menus.texts.separatedLink') }]);

const COLORS = (t: DemoTranslator['t']): Array<{ color: ButtonSeverity; label: string }> => ([
  { color: 'primary', label: t('pages.menus.texts.primary') },
  { color: 'secondary', label: t('pages.menus.texts.secondary') },
  { color: 'success', label: t('pages.menus.texts.success') },
  { color: 'info', label: t('pages.menus.texts.info') },
  { color: 'warning', label: t('pages.menus.texts.warning') },
  { color: 'danger', label: t('pages.menus.texts.danger') },
]);

export function DropdownsMenusPage() {
  const { t, tc } = useT();
  const toast = useToast();
  const choose = (id: string) => toast.info(t('pages.menus.texts.itemChosen'), id);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.menus.title')} icon="chevron-down" breadcrumb />

      <Block title={t('pages.menus.sections.dropdownMenu')} description={t('pages.menus.texts.triggerCanButtonLook')}>
        <div className="demo-line">
          <DropdownMenu label={t('pages.menus.texts.buttonMenu')} format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          <DropdownMenu label={t('pages.menus.texts.linkMenu')} severity="secondary" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          <DropdownMenu label={t('pages.menus.texts.options')} appearance="text" items={ACTIONS(t)} onSelect={choose} />
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.menus.sections.solidButtons')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.pill')} description={t('pages.menus.texts.buttonsDefaultShape')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.outline')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} appearance="outline" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.outlinePill')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} appearance="outline" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.splitButton')} description={t('pages.menus.texts.mainActionSeparateArrow')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu
                key={c.color}
                split
                label={tc(c.label)}
                severity={c.color}
                format="rectangle"
                items={SEPARATE_ACTIONS(t)}
                onSelect={choose}
                onMainClick={() => toast.success(tc(c.label), t('pages.menus.texts.mainAction'))}
              />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.sizes')}>
          <div className="demo-line demo-line--center">
            <DropdownMenu label={t('pages.menus.texts.largeButton')} size="large" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.largeSplit')} severity="secondary" size="large" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
          </div>
          <div className="demo-line demo-line--center">
            <DropdownMenu label={t('pages.menus.texts.smallButton')} size="small" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.smallSplit')} severity="secondary" size="small" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <Block title={t('pages.menus.sections.upward')}>
          <div className="demo-line">
            <DropdownMenu label={t('pages.menus.texts.up')} direction="top" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.split')} direction="top" severity="info" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.right')}>
          <div className="demo-line">
            <DropdownMenu label={t('pages.menus.texts.right')} direction="right" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.split')} direction="right" severity="info" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.left')}>
          <div className="demo-line">
            <DropdownMenu label={t('pages.menus.texts.left')} direction="left" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.split')} direction="left" severity="info" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.activeItem')} description={t('pages.menus.texts.marksCurrentOptionAria')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.sort')}
              icon="arrow-up-down"
              format="rectangle"
              items={[
                { id: 'recentes', label: t('pages.menus.texts.newest'), active: true },
                { id: 'antigos', label: t('pages.menus.texts.oldest') },
                { id: 'valor', label: t('pages.menus.texts.highestValue') },
              ]}
              onSelect={choose}
            />
          </div>
        </Block>

        <Block title={t('pages.menus.sections.disabledItem')} description={t('pages.menus.texts.staysVisibleButCant')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.order')}
              format="rectangle"
              items={[
                { id: 'editar', label: t('pages.menus.texts.edit') },
                { id: 'faturar', label: t('pages.menus.texts.invoice'), disabled: true },
                { id: 'cancelar', label: t('pages.menus.texts.cancel') },
              ]}
              onSelect={choose}
            />
          </div>
        </Block>
        <div className="demo-span-2">
          <Block title={t('pages.menus.sections.closing')} description={t('pages.menus.texts.choosesWhetherMenuCloses')}>
            <div className="demo-line">
              <DropdownMenu label={t('pages.menus.texts.default')} format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.outsideClick')} closeOn="outside" severity="secondary" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.insideClick')} closeOn="inside" severity="info" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.manual')} closeOn="manual" severity="warning" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
            </div>
          </Block>
        </div>
        <Block title={t('pages.menus.sections.form')} description={t('pages.menus.texts.freePanelClosesOnly')}>
          <div className="demo-line">
            <DropdownMenu label={t('pages.menus.texts.sign')} icon="log-in" severity="secondary" format="rectangle" closeOn="outside" menuWidth="17rem">
              {(close) => (
                <form
                  className="demo-menu-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    toast.success(t('pages.menus.texts.signed'), email || t('pages.menus.texts.noEmail'));
                    close();
                  }}
                >
                  <EmailField label={t('pages.menus.texts.email')} value={email} onChange={setEmail} />
                  <PasswordField label={t('pages.menus.texts.password')} value={password} onChange={setPassword} />
                  <CheckboxField label={t('pages.menus.texts.rememberMe')} value={remember} onChange={setRemember} />
                  <Button type="submit" label={t('pages.menus.texts.sign')} format="rectangle" block />
                  <div className="demo-menu-form-footer">
                    <a href="#/ui/menus">{t('pages.menus.texts.newHereSignUp')}</a>
                    <a href="#/ui/menus">{t('pages.menus.texts.forgotYourPassword')}</a>
                  </div>
                </form>
              )}
            </DropdownMenu>
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <Block title={t('pages.menus.sections.centered')} description={t('pages.menus.texts.panelOpensCenteredButton')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.centered')} align="center" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.centeredUpward')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.up')} direction="top" align="center" severity="secondary" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.linkButtonItems')} description={t('pages.menus.texts.itemHrefBecomesLink')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.menu')}
              severity="info"
              format="rectangle"
              items={[
                { id: 'painel', label: t('pages.menus.texts.goDashboard'), icon: 'house', href: '#/' },
                { id: 'perfil', label: t('pages.menus.texts.myProfile'), icon: 'user', href: '#/profile' },
                { type: 'divider' },
                { id: 'copiar', label: t('pages.menus.texts.copyLink'), icon: 'copy', extra: 'Ctrl+C' },
                { id: 'excluir', label: t('pages.menus.texts.delete'), icon: 'trash-2', destructive: true },
              ]}
              onSelect={choose}
            />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.offsetReference')} description={t('pages.menus.texts.movesPanelAwayAnchors')}>
          <div className="demo-line">
            <DropdownMenu label={t('pages.menus.texts.offset')} offset={[10, 20]} format="rectangle" items={ACTIONS(t)} onSelect={choose} />
            <DropdownMenu split label={t('pages.menus.texts.reference')} reference="parent" severity="info" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <div className="demo-span-3">
          <Block title={t('pages.menus.sections.alignment')} description={t('pages.menus.texts.startDefaultEndCenter')}>
            <div className="demo-line">
              <DropdownMenu label={t('pages.menus.texts.start')} format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.rightAligned')} align="end" severity="secondary" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.startEndLargeScreens')} largeScreenAlign="end" severity="info" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.endStartLargeScreens')} align="end" largeScreenAlign="start" severity="warning" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.left')} direction="left" severity="success" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.right')} direction="right" severity="danger" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
              <DropdownMenu label={t('pages.menus.texts.up')} direction="top" severity="accent" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
            </div>
          </Block>
        </div>
        <Block title={t('pages.menus.sections.darkPanel')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.darkMenu')}
              severity="dark"
              format="rectangle"
              dark
              items={[
                { id: 'acao', label: t('pages.menus.texts.action'), active: true },
                { id: 'outra', label: t('pages.menus.texts.anotherAction') },
                { id: 'mais', label: t('pages.menus.texts.somethingElse') },
                { type: 'divider' },
                { id: 'separado', label: t('pages.menus.texts.separatedLink') },
              ]}
              onSelect={choose}
            />
          </div>
        </Block>
      </div>

      <div className="demo-columns-3">
        <Block title={t('pages.menus.sections.rightAlignedPanel')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.rightAligned')} align="end" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.responsiveEndLargeScreens')} description={t('pages.menus.texts.startPhonesEnd64rem')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.responsive')} largeScreenAlign="end" severity="secondary" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.responsiveStartLargeScreens')} description={t('pages.menus.texts.endPhonesStart64rem')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.responsive')} align="end" largeScreenAlign="start" severity="info" format="rectangle" items={ACTIONS(t)} onSelect={choose} />
          </div>
        </Block>
      </div>

      <div className="demo-columns">
        <Block title={t('pages.menus.sections.coloredPanels')} description={t('pages.menus.texts.focusedActiveItemsTake')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} color={c.color} format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
        <Block title={t('pages.menus.sections.ghost')} description={t('pages.menus.texts.subtleOutlineFillsHover')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <DropdownMenu key={c.color} label={tc(c.label)} severity={c.color} appearance="ghost" format="rectangle" items={SEPARATE_ACTIONS(t)} onSelect={choose} />
            ))}
          </div>
        </Block>
      </div>

      <div className="demo-columns-4">
        <Block title={t('pages.menus.sections.nonInteractiveText')} description={t('pages.menus.texts.lineTextTakesNo')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.menu')} format="rectangle" items={[{ type: 'text', label: t('pages.menus.texts.menuText') }, ...ACTIONS(t)]} onSelect={choose} />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.headings')} description={t('pages.menus.texts.theyLabelGroupsActions')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.menu')}
              severity="secondary"
              format="rectangle"
              items={[{ type: 'title', label: t('pages.menus.texts.groupTitle') }, ...ACTIONS(t), { type: 'title', label: t('pages.menus.texts.anotherGroup') }, { id: 'arquivar', label: t('pages.menus.texts.archive') }]}
              onSelect={choose}
            />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.dividers')}>
          <div>
            <DropdownMenu
              label={t('pages.menus.texts.menu')}
              severity="info"
              format="rectangle"
              items={[{ type: 'title', label: t('pages.menus.texts.title') }, ...SEPARATE_ACTIONS(t)]}
              onSelect={choose}
            />
          </div>
        </Block>
        <Block title={t('pages.menus.sections.freeText')} description={t('pages.menus.texts.anyContentInsidePanel')}>
          <div>
            <DropdownMenu label={t('pages.menus.texts.about')} icon="info" appearance="outline" format="rectangle" menuWidth="16rem">
              <div className="demo-menu-text">
                <p>{t('pages.menus.texts.sampleTextFlowsFreely')}</p>
                <p>{t('pages.menus.texts.hereOneMoreSample')}</p>
              </div>
            </DropdownMenu>
          </div>
        </Block>
      </div>
    </div>
  );
}
