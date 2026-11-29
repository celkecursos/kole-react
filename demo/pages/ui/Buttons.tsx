import { useState } from 'react';
import { RowAction, Button, PageHeader, useToast, type ButtonProps, type ButtonSeverity } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const COLORS = (t: DemoTranslator['t']): { color: ButtonSeverity; name: string }[] => ([
  { color: 'primary', name: t('pages.buttons.texts.primary') },
  { color: 'accent', name: t('pages.buttons.texts.accent') },
  { color: 'success', name: t('pages.buttons.texts.success') },
  { color: 'danger', name: t('pages.buttons.texts.error') },
  { color: 'warning', name: t('pages.buttons.texts.warning') },
  { color: 'info', name: t('pages.buttons.texts.info') },
  { color: 'secondary', name: t('pages.buttons.texts.secondary') },
  { color: 'dark', name: t('pages.buttons.texts.dark') },
]);

/** The button in every color. */
function All(props: Omit<ButtonProps, 'severity' | 'label'>) {
  const { t, tc } = useT();
  return (
    <div className="demo-line">
      {COLORS(t).map((c) => (
        <Button key={c.color} severity={c.color} label={tc(c.name)} {...props} />
      ))}
    </div>
  );
}

export function ButtonsPage() {
  const { t } = useT();
  const toast = useToast();
  const [alternate, setAlternate] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.buttons.title')} icon="square-mouse-pointer" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.buttons.sections.default')} description={t('pages.buttons.texts.formatRectangle')}>
          <All format="rectangle" />
          <div className="demo-line">
            <Button label={t('pages.buttons.texts.link')} appearance="text" format="rectangle" />
          </div>
        </Block>
        <Block title={t('pages.buttons.sections.rounded')} description={t('pages.buttons.texts.pillLayoutsDefaultShape')}>
          <All />
          <div className="demo-line">
            <Button label={t('pages.buttons.texts.link')} appearance="text" />
          </div>
        </Block>

        <Block title={t('pages.buttons.sections.soft')} description={t('pages.buttons.texts.appearanceSoft')}>
          <All appearance="soft" format="rectangle" />
        </Block>
        <Block title={t('pages.buttons.sections.softRounded')}>
          <All appearance="soft" />
        </Block>

        <Block title={t('pages.buttons.sections.outline')}>
          <All appearance="outline" format="rectangle" />
        </Block>
        <Block title={t('pages.buttons.sections.roundedOutline')}>
          <All appearance="outline" />
        </Block>

        <Block title={t('pages.buttons.sections.gradient')}>
          <All appearance="gradient" format="rectangle" />
        </Block>
        <Block title={t('pages.buttons.sections.roundedGradient')}>
          <All appearance="gradient" />
        </Block>

        <Block title={t('pages.buttons.sections.disabled')}>
          <div className="demo-line">
            <Button label={t('pages.buttons.texts.primary')} disabled />
            <Button label={t('pages.buttons.texts.secondary')} severity="secondary" disabled />
            <Button label={t('pages.buttons.texts.primary')} appearance="outline" disabled />
            <Button label={t('pages.buttons.texts.error')} severity="danger" appearance="outline" disabled />
          </div>
        </Block>

        <Block title={t('pages.buttons.sections.toggle')} description={t('pages.buttons.texts.pressedTurnsOffAria')}>
          <div className="demo-line">
            <Button label={alternate ? t('pages.buttons.texts.on') : t('pages.buttons.texts.off')} icon={alternate ? 'check' : 'x'} pressed={alternate} onClick={() => setAlternate((x) => !x)} />
            <Button label={t('pages.buttons.texts.alwaysPressed')} severity="accent" pressed />
            <Button label={t('pages.buttons.texts.disabledToggle')} severity="info" disabled />
          </div>
        </Block>
      </div>

      <Block title={t('pages.buttons.sections.loading')} description={t('pages.buttons.texts.spinnerReplacesIconClicks')}>
        <div className="demo-line">
          <Button label={t('pages.buttons.texts.loading')} loading />
          <Button label={t('pages.buttons.texts.loading')} severity="accent" appearance="outline" loading />
          <Button label={t('pages.buttons.texts.loading')} severity="info" appearance="soft" loading />
          <Button label={t('pages.buttons.texts.loading')} severity="warning" appearance="soft" loading iconPosition="right" />
          <Button
            label={demoLoading ? t('pages.buttons.texts.saving') : t('pages.buttons.texts.clickSave')}
            icon="save"
            severity="success"
            loading={demoLoading}
            onClick={() => {
              setDemoLoading(true);
              setTimeout(() => {
                setDemoLoading(false);
                toast.success(t('pages.buttons.texts.saved'));
              }, 1500);
            }}
          />
        </div>
      </Block>

      <Block title={t('pages.buttons.sections.iconOnly')} description={t('pages.buttons.texts.withoutLabelButtonBecomes')}>
        <div className="demo-line">
          {(
            [
              ['building-2', 'primary', 'rectangle', 'solid'],
              ['package', 'info', 'rectangle', 'solid'],
              ['trash-2', 'danger', 'rectangle', 'solid'],
              ['calendar', 'warning', 'rectangle', 'solid'],
              ['house', 'primary', 'pill', 'soft'],
              ['trash-2', 'danger', 'pill', 'soft'],
              ['bell', 'success', 'pill', 'soft'],
              ['shopping-cart', 'accent', 'pill', 'soft'],
              ['phone', 'primary', 'pill', 'outline'],
              ['message-square', 'info', 'pill', 'outline'],
              ['video', 'success', 'pill', 'outline'],
              ['save', 'danger', 'pill', 'outline'],
            ] as const
          ).map(([icon, color, format, appearance], i) => (
            <Button key={i} icon={icon} severity={color} format={format} appearance={appearance} tooltip={icon} aria-label={icon} />
          ))}
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.buttons.sections.ghost')} description={t('pages.buttons.texts.subtleOutlineFillsHover')}>
          <All appearance="ghost" format="rectangle" />
        </Block>
        <Block title={t('pages.buttons.sections.types')} description={t('pages.buttons.texts.htmlButtonTypeButton')}>
          <form className="demo-line" onSubmit={(e) => (e.preventDefault(), toast.info(t('pages.buttons.texts.formSentSubmit')))} onReset={() => toast.info(t('pages.buttons.texts.formClearedReset'))}>
            <Button label={t('pages.buttons.texts.button')} format="rectangle" />
            <Button label={t('pages.buttons.texts.send')} type="submit" severity="success" format="rectangle" />
            <Button label={t('pages.buttons.texts.clear')} type="reset" severity="secondary" format="rectangle" />
          </form>
        </Block>

        <Block title={t('pages.buttons.sections.sizes')}>
          <div className="demo-line demo-line--center">
            <Button label={t('pages.buttons.texts.small')} size="small" />
            <Button label={t('pages.buttons.texts.mediumDefault')} severity="accent" />
            <Button label={t('pages.buttons.texts.large')} size="large" severity="success" />
          </div>
        </Block>
        <Block title={t('pages.buttons.sections.widths')} description={t('pages.buttons.texts.minimumWidthViaStyle')}>
          <div className="demo-line">
            {(['5rem', '7rem', '9rem', '11rem'] as const).map((w, i) => (
              <Button key={w} label={['P', 'M', 'G', 'GG'][i]} severity={(['primary', 'accent', 'warning', 'info'] as const)[i]} format="rectangle" style={{ minWidth: w }} />
            ))}
          </div>
        </Block>

        <Block title={t('pages.buttons.sections.shadows')}>
          <div className="demo-line demo-line--center">
            <Button label={t('pages.buttons.texts.small2')} shadow="small" format="rectangle" />
            <Button label={t('pages.buttons.texts.medium')} shadow="medium" format="rectangle" />
            <Button label={t('pages.buttons.texts.large')} shadow="large" format="rectangle" />
            <Button label={t('pages.buttons.texts.small2')} severity="accent" size="small" shadow="small" format="rectangle" />
            <Button label={t('pages.buttons.texts.medium')} severity="info" shadow="medium" format="rectangle" />
            <Button label={t('pages.buttons.texts.large')} severity="success" size="large" shadow="large" format="rectangle" />
          </div>
        </Block>
        <Block title={t('pages.buttons.sections.raised')} description={t('pages.buttons.texts.shadowRaisedColoredShadow')}>
          <All shadow="raised" format="rectangle" />
        </Block>

        <Block title={t('pages.buttons.sections.highlightedIcon')} description={t('pages.buttons.texts.highlightediconPutsIconDarker')}>
          <div className="demo-line">
            <Button label={t('pages.buttons.texts.primary')} icon="message-square" highlightedIcon format="rectangle" />
            <Button label={t('pages.buttons.texts.accent')} icon="settings" severity="accent" highlightedIcon format="rectangle" />
            <Button label={t('pages.buttons.texts.warning')} icon="circle-alert" severity="warning" highlightedIcon />
            <Button label={t('pages.buttons.texts.info')} icon="phone" severity="info" highlightedIcon />
            <Button label={t('pages.buttons.texts.success')} icon="check" severity="success" highlightedIcon iconPosition="right" format="rectangle" />
            <Button label={t('pages.buttons.texts.cancel')} icon="x" severity="danger" highlightedIcon iconPosition="right" />
          </div>
        </Block>
        <Block title={t('pages.buttons.sections.icon')}>
          <div className="demo-line">
            <Button label={t('pages.buttons.texts.newOrder')} icon="plus" />
            <Button label={t('pages.buttons.texts.export')} icon="download" severity="secondary" />
            <Button label={t('pages.buttons.texts.next')} icon="arrow-right" iconPosition="right" appearance="outline" />
            <Button label={t('pages.buttons.texts.delete')} icon="trash-2" severity="danger" appearance="soft" />
          </div>
        </Block>
      </div>

      <Block title={t('pages.buttons.sections.rowActions')} description={t('pages.buttons.texts.rowactionIconOnlyButton')}>
        <div className="demo-line">
          <RowAction icon="eye" label={t('pages.buttons.texts.view')} severity="primary" />
          <RowAction icon="pencil" label={t('pages.buttons.texts.edit')} severity="accent" />
          <RowAction icon="trash-2" label={t('pages.buttons.texts.delete')} severity="danger" />
        </div>
      </Block>

      <Block title={t('pages.buttons.sections.block')} description={t('pages.buttons.texts.blockTakesFullAvailable')}>
        <Button label={t('pages.buttons.texts.placeOrder')} icon="check" block format="rectangle" />
        <Button label={t('pages.buttons.texts.keepShopping')} severity="accent" block format="rectangle" />
        <div className="demo-buttons-middle">
          <Button label={t('pages.buttons.texts.saveDraft')} severity="danger" appearance="soft" block format="rectangle" />
          <Button label={t('pages.buttons.texts.scheduleSending')} severity="warning" block format="rectangle" />
        </div>
        <div className="demo-line" style={{ justifyContent: 'flex-end' }}>
          <Button label={t('pages.buttons.texts.cancel')} severity="secondary" format="rectangle" />
          <Button label={t('pages.buttons.texts.confirm')} severity="info" format="rectangle" />
        </div>
      </Block>
    </div>
  );
}
