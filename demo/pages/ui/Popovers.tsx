import { Avatar, Popover, Button, PageHeader, Icon, useToast, type PopoverColor, type PopoverPlacement, type ButtonSeverity } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const DIRECTIONS = (t: DemoTranslator['t']): Array<{ placementValue: PopoverPlacement; label: string }> => ([
  { placementValue: 'top', label: t('pages.popovers.texts.top') },
  { placementValue: 'right', label: t('pages.popovers.texts.right') },
  { placementValue: 'bottom', label: t('pages.popovers.texts.bottom') },
  { placementValue: 'left', label: t('pages.popovers.texts.left') },
]);

/** Popover color + the severity of the button that opens it (same names, except `primary`/`dark`). */
const COLORS = (t: DemoTranslator['t']): Array<{ color: PopoverColor; label: string; placementValue: PopoverPlacement }> => ([
  { color: 'primary', label: t('pages.popovers.texts.primary'), placementValue: 'top' },
  { color: 'secondary', label: t('pages.popovers.texts.secondary'), placementValue: 'right' },
  { color: 'info', label: t('pages.popovers.texts.info'), placementValue: 'bottom' },
  { color: 'warning', label: t('pages.popovers.texts.warning'), placementValue: 'left' },
  { color: 'success', label: t('pages.popovers.texts.success'), placementValue: 'top' },
  { color: 'danger', label: t('pages.popovers.texts.danger'), placementValue: 'right' },
  { color: 'accent', label: t('pages.popovers.texts.accent'), placementValue: 'bottom' },
  { color: 'dark', label: t('pages.popovers.texts.dark'), placementValue: 'top' },
]);

const COLOR_NAME = (t: DemoTranslator['t']): Record<PopoverColor, string> => ({
  primary: t('pages.popovers.texts.primary2'),
  secondary: t('pages.popovers.texts.secondary2'),
  info: 'informativa',
  warning: t('pages.popovers.texts.warning2'),
  success: t('pages.popovers.texts.success2'),
  danger: t('pages.popovers.texts.danger2'),
  accent: t('pages.popovers.texts.accent2'),
  dark: 'escura',
});

export function PopoversPage() {
  const { t, tc } = useT();
  const toast = useToast();

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.popovers.title')} icon="message-square" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.popovers.sections.default')} description={t('pages.popovers.texts.clickOpenClickOutside')}>
          <div className="demo-line">
            {DIRECTIONS(t).map((d) => (
              <Popover key={d.placementValue} position={d.placementValue} title={t('pages.popovers.texts.popover', { value: d.label.toLowerCase() })} content={t('pages.popovers.texts.hereSomeInterestingContent')}>
                <Button label={tc(d.label)} format="rectangle" />
              </Popover>
            ))}
          </div>
        </Block>
        <Block title={t('pages.popovers.sections.coloredHeader')} description={t('pages.popovers.texts.onlyTitleTakesColor')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <Popover key={c.color} color={c.color} appearance="header" position={c.placementValue} title={t('pages.popovers.texts.coloredHeader')} content={t('pages.popovers.texts.popoverHeaderColor', { v: COLOR_NAME(t)[c.color] })}>
                <Button label={tc(c.label)} severity={c.color as ButtonSeverity} appearance="outline" format="rectangle" />
              </Popover>
            ))}
          </div>
        </Block>
      </div>

      <Block title={t('pages.popovers.sections.coloredPopovers')} description={t('pages.popovers.texts.wholePopoverColor')}>
        <div className="demo-line">
          {COLORS(t).map((c) => (
            <Popover key={c.color} color={c.color} appearance="solid" position={c.placementValue} title={t('pages.popovers.texts.coloredBackground')} content={t('pages.popovers.texts.popoverBackgroundColor', { v: COLOR_NAME(t)[c.color] })}>
              <Button label={tc(c.label)} severity={c.color as ButtonSeverity} format="rectangle" />
            </Popover>
          ))}
        </div>
      </Block>

      <Block title={t('pages.popovers.sections.softPopovers')} description={t('pages.popovers.texts.lightBackgroundColor')}>
        <div className="demo-line">
          {COLORS(t).map((c) => (
            <Popover key={c.color} color={c.color} appearance="soft" position={c.placementValue} title={t('pages.popovers.texts.lightBackground')} content={t('pages.popovers.texts.popoverLightBackgroundColor', { v: COLOR_NAME(t)[c.color] })}>
              <Button label={tc(c.label)} severity={c.color as ButtonSeverity} appearance="soft" format="rectangle" />
            </Popover>
          ))}
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.popovers.sections.closesNextClick')} description={t('pages.popovers.texts.anyClickEvenPopover')}>
          <div className="demo-line">
            {DIRECTIONS(t).map((d, i) => (
              <Popover key={d.placementValue} trigger="focus" position={d.placementValue} title={t('pages.popovers.texts.dismissiblePopover')} content={t('pages.popovers.texts.hereSomeInterestingContent')}>
                <Button label={tc(d.label)} severity={(['primary', 'secondary', 'info', 'warning'] as const)[i]} format="rectangle" />
              </Popover>
            ))}
          </div>
        </Block>
        <Block title={t('pages.popovers.sections.disabledButton')} description={t('pages.popovers.texts.opensHoverKeyboardFocus')}>
          <div className="demo-line">
            {(['top', 'right', 'bottom'] as const).map((p) => (
              <Popover key={p} trigger="hover" position={p} content={t('pages.popovers.texts.actionDisabledRightNow')}>
                <Button label={t('pages.popovers.texts.disabledButton')} format="rectangle" disabled />
              </Popover>
            ))}
          </div>
        </Block>

        <Block title={t('pages.popovers.sections.icons')} description={t('pages.popovers.texts.hover')}>
          <div className="demo-line demo-line--center">
            {(
              [
                ['secondary', 'left', 'info', tc('Informações')],
                ['info', 'top', 'circle-question-mark', tc('Ajuda')],
                ['warning', 'bottom', 'triangle-alert', tc('Atenção')],
                ['success', 'right', 'circle-check', tc('Tudo certo')],
              ] as const
            ).map(([color, placementValue, icon, label]) => (
              <Popover key={icon} trigger="hover" color={color} appearance="solid" position={placementValue} content={t('pages.popovers.texts.popoverExplainsWhatIcon')}>
                <button type="button" className={`demo-popover-icon demo-popover-icon--${color}`} aria-label={label}>
                  <Icon icon={icon} />
                </button>
              </Popover>
            ))}
          </div>
        </Block>
        <Block title={t('pages.popovers.sections.avatars')} description={t('pages.popovers.texts.clickPersonSeeTheir')}>
          <div className="demo-line demo-line--center">
            {(
              [
                ['Ana Pereira', '#1f5fe0', 'primary', 'top', tc('Gerente comercial')],
                ['Bruno Lima', '#e8590c', 'accent', 'right', tc('Vendedor')],
                ['Carla Dias', '#15803d', 'success', 'bottom', tc('Financeiro')],
              ] as const
            ).map(([name, background, color, placementValue, role]) => (
              <Popover key={name} color={color} appearance="header" position={placementValue} title={name} content={role}>
                <button type="button" className="demo-popover-avatar" aria-label={name}>
                  <Avatar name={name} photo={portrait(background, name[0])} size="2.5rem" />
                </button>
              </Popover>
            ))}
          </div>
        </Block>
      </div>

      <Block title={t('pages.popovers.sections.freeContent')} description={t('pages.popovers.texts.contentCanHaveFormatted')}>
        <div className="demo-line">
          <Popover
            title={t('pages.popovers.texts.orderPed20260042')}
            position="right"
            width="19rem"
            content={
              <div className="demo-popover-rich">
                <p>
                  Mercado Bom Preço · <strong>R$ 1.239,90</strong>
                </p>
                <p>{tc('Entrega prevista para amanhã, das 8h às 12h.')}</p>
                <div className="demo-line">
                  <Button label={tc("Ver pedido")} size="small" format="rectangle" onClick={() => toast.info(tc('Ver pedido'), 'PED-2026-0042')} />
                  <Button label={tc("Copiar código")} size="small" appearance="outline" format="rectangle" onClick={() => toast.success(tc('Copiado'), 'PED-2026-0042')} />
                </div>
              </div>
            }
          >
            <Button label={t('pages.popovers.texts.orderSummary')} icon="package" appearance="outline" format="rectangle" />
          </Popover>
        </div>
      </Block>
    </div>
  );
}
