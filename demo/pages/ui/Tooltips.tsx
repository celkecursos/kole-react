import { Avatar, Button, PageHeader, Tooltip, Icon, type TooltipColor, type TooltipPlacement, type ButtonSeverity } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const DIRECTIONS = (t: DemoTranslator['t']): Array<{ placementValue: TooltipPlacement; label: string }> => ([
  { placementValue: 'top', label: t('pages.tooltips.texts.tooltipTop') },
  { placementValue: 'right', label: t('pages.tooltips.texts.tooltipRight') },
  { placementValue: 'bottom', label: t('pages.tooltips.texts.tooltipBottom') },
  { placementValue: 'left', label: t('pages.tooltips.texts.tooltipLeft') },
]);

const COLORS = (t: DemoTranslator['t']): Array<{ color: TooltipColor; label: string; placementValue: TooltipPlacement; buttonNode: ButtonSeverity; appearance?: 'outline' }> => ([
  { color: 'primary', label: t('pages.tooltips.texts.primary'), placementValue: 'top', buttonNode: 'primary' },
  { color: 'secondary', label: t('pages.tooltips.texts.secondary'), placementValue: 'right', buttonNode: 'secondary' },
  { color: 'warning', label: t('pages.tooltips.texts.warning'), placementValue: 'bottom', buttonNode: 'warning' },
  { color: 'info', label: t('pages.tooltips.texts.info'), placementValue: 'left', buttonNode: 'info' },
  { color: 'success', label: t('pages.tooltips.texts.success'), placementValue: 'top', buttonNode: 'success' },
  { color: 'danger', label: t('pages.tooltips.texts.danger'), placementValue: 'bottom', buttonNode: 'danger' },
  { color: 'accent', label: t('pages.tooltips.texts.accent'), placementValue: 'top', buttonNode: 'accent' },
  { color: 'light', label: t('pages.tooltips.texts.light'), placementValue: 'top', buttonNode: 'secondary', appearance: 'outline' },
  { color: 'default', label: t('pages.tooltips.texts.default'), placementValue: 'top', buttonNode: 'dark' },
]);

export function TooltipsPage() {
  const { t, tc } = useT();
  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.tooltips.title')} icon="message-square" breadcrumb />

      <Block title={t('pages.tooltips.sections.directions')} description={t('pages.tooltips.texts.hoverFocusKeyboardIf')}>
        <div className="demo-line">
          {DIRECTIONS(t).map((d) => (
            <Tooltip key={d.placementValue} text={tc(d.label)} position={d.placementValue}>
              <Button label={tc(d.label)} format="rectangle" />
            </Tooltip>
          ))}
        </div>
      </Block>

      <Block title={t('pages.tooltips.sections.colors')}>
        <div className="demo-line">
          {COLORS(t).map((c) => (
            <Tooltip key={c.color} text={t('pages.tooltips.texts.tooltip', { value: c.label.toLowerCase() })} color={c.color} position={c.placementValue}>
              <Button label={tc(c.label)} severity={c.buttonNode} appearance={c.appearance} format="rectangle" />
            </Tooltip>
          ))}
        </div>
      </Block>

      <div className="demo-columns-3">
        <Block title={t('pages.tooltips.sections.links')}>
          <p className="demo-tooltips-text">{t('pages.tooltips.texts.hoverOver')}<Tooltip text={t('pages.tooltips.texts.opensDeliveryPolicy')} color="primary">
              <a href="#/ui/tooltips" onClick={(e) => e.preventDefault()}>{t('pages.tooltips.texts.link')}</a>
            </Tooltip>{t('pages.tooltips.texts.seeTooltip')}</p>
        </Block>
        <Block title={t('pages.tooltips.sections.icons')} description={t('pages.tooltips.texts.iconOnlyButtonsTooltip')}>
          <div className="demo-line demo-line--center">
            {(
              [
                ['house', tc('Início'), 'primary'],
                ['mail', tc('Mensagens'), 'secondary'],
                ['user-plus', tc('Convidar pessoa'), 'warning'],
                ['send', tc('Enviar'), 'info'],
                ['ellipsis', tc('Mais opções'), 'success'],
              ] as const
            ).map(([icon, label, color]) => (
              <Tooltip key={icon} text={label} color={color}>
                <button type="button" className={`demo-tooltips-icon demo-tooltips-icon--${color}`} aria-label={label}>
                  <Icon icon={icon} />
                </button>
              </Tooltip>
            ))}
          </div>
        </Block>
        <Block title={t('pages.tooltips.sections.disabledElement')} description={t('pages.tooltips.texts.tooltipOpensEvenButton')}>
          <div>
            <Tooltip text={t('pages.tooltips.texts.disabledButtonTooltip')}>
              <Button label={t('pages.tooltips.texts.disabledButton')} format="rectangle" disabled />
            </Tooltip>
          </div>
        </Block>

        <Block title={t('pages.tooltips.sections.images')}>
          <div className="demo-line demo-line--center">
            {(
              [
                ['Ana Pereira', '#1f5fe0', '2rem'],
                ['Bruno Lima', '#e8590c', '2.75rem'],
                ['Carla Dias', '#15803d', '3.5rem'],
              ] as const
            ).map(([name, background, size]) => (
              <Tooltip key={name} text={name} color="primary">
                <button type="button" className="demo-tooltips-avatar" aria-label={name}>
                  <Avatar name={name} photo={portrait(background, name[0])} size={size} />
                </button>
              </Tooltip>
            ))}
          </div>
        </Block>
        <Block title={t('pages.tooltips.sections.formattedContent')} description={t('pages.tooltips.texts.textCanHaveBold')}>
          <div>
            <Tooltip
              text={
                <>
                  <strong>{tc('Atalho:')}</strong> Ctrl + S
                  <br />
                  <em>{tc('Salva sem sair da tela.')}</em>
                </>
              }
              position="right"
            >
              <Button label={t('pages.tooltips.texts.save')} icon="save" appearance="outline" format="rectangle" />
            </Tooltip>
          </div>
        </Block>
        <Block title={t('pages.tooltips.sections.throughButtonItself')} description={<>{tc('O Button aceita a prop tooltip (útil nos que têm só ícone).')}</>}>
          <div className="demo-line">
            <Button icon="pencil" tooltip={t('pages.tooltips.texts.edit')} aria-label={t('pages.tooltips.texts.edit')} appearance="soft" format="rectangle" />
            <Button icon="copy" tooltip={t('pages.tooltips.texts.duplicate')} aria-label={t('pages.tooltips.texts.duplicate')} appearance="soft" format="rectangle" />
            <Button icon="trash-2" tooltip={t('pages.tooltips.texts.delete')} aria-label={t('pages.tooltips.texts.delete')} severity="danger" appearance="soft" format="rectangle" />
          </div>
        </Block>
      </div>
    </div>
  );
}
