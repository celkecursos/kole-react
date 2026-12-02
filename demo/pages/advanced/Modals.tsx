import { useState } from 'react';
import {
  Popover,
  Button,
  CloseButton,
  PageHeader,
  TextareaField,
  TextField,
  Dialog,
  Tooltip,
  useToast,
  type DialogAnimation,
  type DialogProps,
} from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const PARAGRAPH = (t: DemoTranslator['t']) => (t('pages.modals.texts.sampleTextDialogOnly'));

const ANIMATIONS = (t: DemoTranslator['t']): Array<[DialogAnimation, string]> => ([
  ['scale', t('pages.modals.texts.scale')],
  ['slide-right', t('pages.modals.texts.slideRight')],
  ['slide-up', t('pages.modals.texts.slideBottom')],
  ['newspaper', t('pages.modals.texts.newspaper')],
  ['fall', t('pages.modals.texts.fall')],
  ['rotate-horizontal', t('pages.modals.texts.horizontalFlip')],
  ['rotate-vertical', t('pages.modals.texts.verticalFlip')],
  ['super-scale', t('pages.modals.texts.superScale')],
  ['licensePlate', t('pages.modals.texts.sign')],
  ['flip-up', t('pages.modals.texts.rotateBottom')],
  ['rotate-left', t('pages.modals.texts.rotateLeft')],
]);

const FULL_SCREEN = (t: DemoTranslator['t']): Array<[DialogProps['fullScreenBelow'] | 'always', string]> => ([
  ['always', t('pages.modals.texts.fullScreen')],
  ['sm', t('pages.modals.texts.fullScreenBelowSm')],
  ['md', t('pages.modals.texts.fullScreenBelowMd')],
  ['lg', t('pages.modals.texts.fullScreenBelowLg')],
  ['xl', t('pages.modals.texts.fullScreenBelowXl')],
  ['xxl', t('pages.modals.texts.fullScreenBelowXxl')],
]);

export function ModalsPage() {
  const { t } = useT();
  const toast = useToast();
  // one dialog open at a time, identified by a key
  const [open, setOpen] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  const abrir = (key: string) => () => setOpen(key);
  const close = () => setOpen(null);
  const defaultFooter = (
    <>
      <Button label={t('pages.modals.texts.close')} severity="secondary" format="rectangle" onClick={close} />
      <Button
        label={t('pages.modals.texts.saveChanges')}
        format="rectangle"
        onClick={() => {
          close();
          toast.success(t('pages.modals.texts.changesSaved'));
        }}
      />
    </>
  );
  const text = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>{PARAGRAPH(t)}</p>);
  const props = (key: string): Pick<DialogProps, 'open' | 'onClose'> => ({ open: open === key, onClose: close });

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.modals.title')} icon="app-window" breadcrumb />

      <div className="demo-columns-3">
        <Block title={t('pages.modals.sections.basic')}>
          <div>
            <Button label={t('pages.modals.texts.openDialog')} format="rectangle" onClick={abrir('basico')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.staticBackdrop')} description={t('pages.modals.texts.doesntCloseOutsideClick')}>
          <div>
            <Button label={t('pages.modals.texts.openStaticBackdrop')} format="rectangle" onClick={abrir('estatico')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.longContent')} description={t('pages.modals.texts.dialogGrowsPageScrolls')}>
          <div>
            <Button label={t('pages.modals.texts.openLongContent')} format="rectangle" onClick={abrir('longo')} />
          </div>
        </Block>

        <Block title={t('pages.modals.sections.top')} description={t('pages.modals.texts.defaultDialogCentered')}>
          <div className="demo-line">
            <Button label={t('pages.modals.texts.centered')} format="rectangle" onClick={abrir('centro')} />
            <Button label={t('pages.modals.texts.top')} appearance="outline" format="rectangle" onClick={abrir('topo')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.scrollingBody')} description={t('pages.modals.texts.fixedHeaderFooterOnly')}>
          <div>
            <Button label={t('pages.modals.texts.openScrollingBody')} format="rectangle" onClick={abrir('corpo')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.tooltipsPopovers')} description={t('pages.modals.texts.theyWorkInsideDialog')}>
          <div>
            <Button label={t('pages.modals.texts.openDialog')} format="rectangle" onClick={abrir('dicas')} />
          </div>
        </Block>

        <Block title={t('pages.modals.sections.usingGrid')}>
          <div>
            <Button label={t('pages.modals.texts.openDialog')} format="rectangle" onClick={abrir('grade')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.switchBetweenDialogs')} description={t('pages.modals.texts.oneDialogOpensOther')}>
          <div>
            <Button label={t('pages.modals.texts.openFirst')} format="rectangle" onClick={abrir('primeiro')} />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.sizes')}>
          <div className="demo-line">
            <Button label={t('pages.modals.texts.extraLarge')} format="rectangle" onClick={abrir('xg')} />
            <Button label={t('pages.modals.texts.large')} format="rectangle" onClick={abrir('g')} />
            <Button label={t('pages.modals.texts.small')} format="rectangle" onClick={abrir('p')} />
          </div>
        </Block>
      </div>

      <Block title={t('pages.modals.sections.fullScreen')} description={t('pages.modals.texts.alwaysOnlyBelowScreen')}>
        <div className="demo-line">
          {FULL_SCREEN(t).map(([key, label]) => (
            <Button key={key} label={label} format="rectangle" onClick={abrir(`cheia-${key}`)} />
          ))}
        </div>
      </Block>

      <Block title={t('pages.modals.sections.variableContent')} description={t('pages.modals.texts.sameDialogFilledAccording')}>
        <div className="demo-line">
          {['@ana', '@bruno', '@celke'].map((d, i) => (
            <Button
              key={d}
              label={t('pages.modals.texts.message', { d })}
              severity={(['primary', 'accent', 'secondary'] as const)[i]}
              appearance="outline"
              format="rectangle"
              onClick={() => {
                setRecipient(d);
                setOpen('mensagem');
              }}
            />
          ))}
        </div>
      </Block>

      <Block title={t('pages.modals.sections.entranceEffects')} description={rich(t('pages.modals.texts.entranceEffectsDesc'))}>
        <div className="demo-modals-effects">
          {ANIMATIONS(t).map(([key, label]) => (
            <Button key={key} label={label} appearance="outline" format="rectangle" block onClick={abrir(`anim-${key}`)} />
          ))}
        </div>
      </Block>

      <div className="demo-columns-3">
        <Block title={t('pages.modals.sections.closeButton')}>
          <div>
            <CloseButton />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.disabled')}>
          <div>
            <CloseButton disabled />
          </div>
        </Block>
        <Block title={t('pages.modals.sections.lightVariant')} description={t('pages.modals.texts.darkBackgrounds')}>
          <div className="demo-modals-dark">
            <CloseButton variant="light" />
            <CloseButton variant="light" disabled />
          </div>
        </Block>
      </div>

      {/* ---- the dialogs ---- */}
      <Dialog {...props('basico')} title={t('pages.modals.texts.dialogTitle')} footer={defaultFooter}>
        <p className="demo-modals-text">{PARAGRAPH(t)}</p>
      </Dialog>
      <Dialog {...props('estatico')} title={t('pages.modals.texts.staticBackdrop')} dismissible={false} footer={defaultFooter}>
        <p className="demo-modals-text">{t('pages.modals.texts.clickOutsidePressEsc')}</p>
      </Dialog>
      <Dialog {...props('longo')} title={t('pages.modals.texts.longContent')} scroll="page" footer={defaultFooter}>
        <div className="demo-modals-text">{text(14)}</div>
      </Dialog>
      <Dialog {...props('centro')} title={t('pages.modals.texts.centered')} footer={defaultFooter}>
        <p className="demo-modals-text">{t('pages.modals.texts.dialogSitsMiddleScreen')}</p>
      </Dialog>
      <Dialog {...props('topo')} title={t('pages.modals.texts.top')} position="top" footer={defaultFooter}>
        <p className="demo-modals-text">{t('pages.modals.texts.dialogSitsNearTop')}</p>
      </Dialog>
      <Dialog {...props('corpo')} title={t('pages.modals.texts.scrollingBody')} footer={defaultFooter}>
        <div className="demo-modals-text">{text(14)}</div>
      </Dialog>
      <Dialog {...props('dicas')} title={t('pages.modals.texts.tooltipsPopovers')} footer={defaultFooter}>
        <div className="demo-modals-text">
          <p>{t('pages.modals.texts.this')}<Popover title={t('pages.modals.texts.popoverTitle')} content={t('pages.modals.texts.popoverContentGoesHere')} position="right">
              <Button label={t('pages.modals.texts.button')} size="small" appearance="soft" format="rectangle" />
            </Popover>{t('pages.modals.texts.opensPopoverClick')}</p>
          <p>
            <Tooltip text={t('pages.modals.texts.tooltip')}>
              <a href="#/advanced/modals" onClick={(e) => e.preventDefault()}>{t('pages.modals.texts.link')}</a>
            </Tooltip>{' '}
            e{' '}
            <Tooltip text={t('pages.modals.texts.anotherTooltip')}>
              <a href="#/advanced/modals" onClick={(e) => e.preventDefault()}>{t('pages.modals.texts.otherOne')}</a>
            </Tooltip>{t('pages.modals.texts.showTooltipsHover')}</p>
        </div>
      </Dialog>
      <Dialog {...props('grade')} title={t('pages.modals.texts.usingGrid')} size="large" footer={defaultFooter}>
        <div className="demo-modals-grid">
          <div className="demo-modals-cell demo-modals-cell--6">{t('pages.modals.texts.col6')}</div>
          <div className="demo-modals-cell demo-modals-cell--6">{t('pages.modals.texts.col6')}</div>
          <div className="demo-modals-cell demo-modals-cell--4">{t('pages.modals.texts.col4')}</div>
          <div className="demo-modals-cell demo-modals-cell--4">{t('pages.modals.texts.col4')}</div>
          <div className="demo-modals-cell demo-modals-cell--4">{t('pages.modals.texts.col4')}</div>
          <div className="demo-modals-cell demo-modals-cell--3">{t('pages.modals.texts.col3')}</div>
          <div className="demo-modals-cell demo-modals-cell--9">{t('pages.modals.texts.col9')}</div>
        </div>
      </Dialog>
      <Dialog
        {...props('primeiro')}
        title={t('pages.modals.texts.firstDialog')}
        footer={<Button label={t('pages.modals.texts.openSecond')} format="rectangle" onClick={abrir('segundo')} />}
      >
        <p className="demo-modals-text">{t('pages.modals.texts.showSecondDialogHide')}</p>
      </Dialog>
      <Dialog
        {...props('segundo')}
        title={t('pages.modals.texts.secondDialog')}
        footer={<Button label={t('pages.modals.texts.backFirst')} format="rectangle" onClick={abrir('primeiro')} />}
      >
        <p className="demo-modals-text">{t('pages.modals.texts.hideDialogShowFirst')}</p>
      </Dialog>
      <Dialog {...props('xg')} title={t('pages.modals.texts.extraLargeDialog')} size="xlarge">
        <p className="demo-modals-text">{PARAGRAPH(t)}</p>
      </Dialog>
      <Dialog {...props('g')} title={t('pages.modals.texts.largeDialog')} size="large">
        <p className="demo-modals-text">{PARAGRAPH(t)}</p>
      </Dialog>
      <Dialog {...props('p')} title={t('pages.modals.texts.smallDialog')} size="small">
        <p className="demo-modals-text">{PARAGRAPH(t)}</p>
      </Dialog>
      {FULL_SCREEN(t).map(([key, label]) => (
        <Dialog
          key={key}
          {...props(`cheia-${key}`)}
          title={label}
          size={key === 'always' ? 'full' : 'large'}
          fullScreenBelow={key === 'always' ? undefined : key}
          footer={defaultFooter}
        >
          {/* at the full size the body comes without padding (it's made for edge-to-edge content) */}
          <div className={key === 'always' ? 'demo-modals-text demo-modals-text--pad' : 'demo-modals-text'}>{text(3)}</div>
        </Dialog>
      ))}
      <Dialog
        {...props('mensagem')}
        title={t('pages.modals.texts.newMessage', { recipient })}
        footer={
          <>
            <Button label={t('pages.modals.texts.close')} severity="secondary" format="rectangle" onClick={close} />
            <Button
              label={t('pages.modals.texts.sendMessage')}
              icon="send"
              format="rectangle"
              onClick={() => {
                close();
                toast.success(t('pages.modals.texts.messageSent'), t('pages.modals.texts.to', { recipient }));
              }}
            />
          </>
        }
      >
        <div className="demo-stack-p">
          <TextField label={t('pages.modals.texts.recipient')} value={recipient} onChange={setRecipient} />
          <TextareaField label={t('pages.modals.texts.message2')} />
        </div>
      </Dialog>
      {ANIMATIONS(t).map(([key, label]) => (
        <Dialog key={key} {...props(`anim-${key}`)} title={label} animation={key} footer={defaultFooter}>
          <p className="demo-modals-text">{PARAGRAPH(t)}</p>
        </Dialog>
      ))}
    </div>
  );
}
