import { useState } from 'react';
import { Button, PageHeader, Toast, useToast, type ToastColor, type ToastPosition, type ButtonSeverity } from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const POSITIONS = (t: DemoTranslator['t']): Array<{ placementValue: ToastPosition; label: string }> => ([
  { placementValue: 'top-left', label: t('pages.toasts.texts.topLeft') },
  { placementValue: 'top-center', label: t('pages.toasts.texts.topCenter') },
  { placementValue: 'top-right', label: t('pages.toasts.texts.topRight') },
  { placementValue: 'middle-left', label: t('pages.toasts.texts.middleLeft') },
  { placementValue: 'middle-center', label: t('pages.toasts.texts.middleCenter') },
  { placementValue: 'middle-right', label: t('pages.toasts.texts.middleRight') },
  { placementValue: 'bottom-left', label: t('pages.toasts.texts.bottomLeft') },
  { placementValue: 'bottom-center', label: t('pages.toasts.texts.bottomCenter') },
  { placementValue: 'bottom-right', label: t('pages.toasts.texts.bottomRight') },
]);

const COLORS = (t: DemoTranslator['t']): Array<{ color: ToastColor; label: string }> => ([
  { color: 'primary', label: t('pages.toasts.texts.primary') },
  { color: 'secondary', label: t('pages.toasts.texts.secondary') },
  { color: 'warning', label: t('pages.toasts.texts.warning') },
  { color: 'info', label: t('pages.toasts.texts.info') },
  { color: 'success', label: t('pages.toasts.texts.success') },
  { color: 'danger', label: t('pages.toasts.texts.danger') },
]);

export function ToastsPage() {
  const { t, tc } = useT();
  const toast = useToast();
  // fixed toasts on the page that can be closed
  const [closed, setClosed] = useState<string[]>([]);
  const close = (id: string) => () => setClosed((f) => [...f, id]);
  const open = (id: string) => !closed.includes(id);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.toasts.title')} icon="bell" breadcrumb />

      <Block title={t('pages.toasts.sections.positions')} description={t('pages.toasts.texts.usetoastShowEachPosition')}>
        <div className="demo-line">
          {POSITIONS(t).map((p) => (
            <Button
              key={p.placementValue}
              label={tc(p.label)}
              appearance="outline"
              format="rectangle"
              onClick={() => toast.show({ title: t('pages.toasts.texts.celkeKole'), detail: t('pages.toasts.texts.notice', { value: p.label.toLowerCase() }), position: p.placementValue, appearance: 'default', icon: 'bell' })}
            />
          ))}
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.toasts.sections.softColors')} description={t('pages.toasts.texts.lightBackgroundColorDefault')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <Button
                key={c.color}
                label={tc(c.label)}
                severity={c.color as ButtonSeverity}
                appearance="soft"
                format="rectangle"
                onClick={() => toast.show({ title: tc(c.label), detail: t('pages.toasts.texts.yourNoticeShowsUp'), color: c.color, icon: 'bell' })}
              />
            ))}
          </div>
        </Block>
        <Block title={t('pages.toasts.sections.solidColors')}>
          <div className="demo-line">
            {COLORS(t).map((c) => (
              <Button
                key={c.color}
                label={tc(c.label)}
                severity={c.color as ButtonSeverity}
                format="rectangle"
                onClick={() => toast.show({ title: tc(c.label), detail: t('pages.toasts.texts.yourNoticeShowsUp'), color: c.color, appearance: 'solid', icon: 'bell' })}
              />
            ))}
          </div>
        </Block>
      </div>

      <div className="demo-columns-3">
        <div className="demo-stack">
          <Block title={t('pages.toasts.sections.liveExample')} description={t('pages.toasts.texts.successInfoWarningDanger')}>
            <div className="demo-line">
              <Button label={t('pages.toasts.texts.showToast')} format="rectangle" onClick={() => toast.success(t('pages.toasts.texts.orderSaved'), t('pages.toasts.texts.ped20260042Was'))} />
              <Button label={t('pages.toasts.texts.error')} severity="danger" appearance="outline" format="rectangle" onClick={() => toast.danger(t('pages.toasts.texts.failedSave'), t('pages.toasts.texts.tryAgainMoment'))} />
            </div>
          </Block>
          <Block title={t('pages.toasts.sections.colorSchemes')} description={t('pages.toasts.texts.fixedSolidToastsText')}>
            <div className="demo-toasts-stack">
              {(
                [
                  ['primary', tc('primária')],
                  ['accent', tc('de destaque')],
                  ['success', tc('de sucesso')],
                  ['info', 'informativa'],
                ] as const
              ).map(
                ([c, name]) =>
                  open(`esq-${c}`) && (
                    <Toast key={c} color={c} appearance="solid" detail={t('pages.toasts.texts.hiNoticeColor', { name })} onClose={close(`esq-${c}`)} />
                  ),
              )}
            </div>
          </Block>
        </div>

        <div className="demo-stack">
          <Block title={t('pages.toasts.sections.basic')} description={t('pages.toasts.texts.templateHeaderIconTitle')}>
            {open('basico') && (
              <Toast variant="header" appearance="default" icon="bell" title={t('pages.toasts.texts.celkeKole')} time={tc("há 11 min")} detail={t('pages.toasts.texts.hiNoticeMessage')} onClose={close('basico')} />
            )}
          </Block>
          <Block title={t('pages.toasts.sections.stacked')} description={t('pages.toasts.texts.severalNoticesOneBelow')}>
            <div className="demo-toasts-stack">
              {open('pilha1') && (
                <Toast variant="header" appearance="default" icon="bell" title={t('pages.toasts.texts.celkeKole')} time="agora" detail={t('pages.toasts.texts.seeJustLike')} onClose={close('pilha1')} />
              )}
              {open('pilha2') && (
                <Toast variant="header" appearance="default" icon="bell" title={t('pages.toasts.texts.celkeKole')} time={tc("há 2 s")} detail={t('pages.toasts.texts.headsUpNoticesStack')} onClose={close('pilha2')} />
              )}
            </div>
          </Block>
        </div>

        <div className="demo-stack">
          <Block title={t('pages.toasts.sections.translucent')} description={t('pages.toasts.texts.frostedGlassLetsBackground')}>
            <div className="demo-toasts-background">
              <Toast variant="header" appearance="translucent" icon="bell" title={t('pages.toasts.texts.celkeKole')} time={tc("há 11 min")} detail={t('pages.toasts.texts.hiNoticeMessage')} onClose={() => toast.info(t('pages.toasts.texts.justExample'), t('pages.toasts.texts.oneStaysPut'))} />
            </div>
          </Block>
          <Block title={t('pages.toasts.sections.customContent')} description={t('pages.toasts.texts.buttonsLinksInsideNotice')}>
            <div className="demo-toasts-stack">
              {open('proprio') && <Toast appearance="default" detail={t('pages.toasts.texts.hiNoticeMessage')} onClose={close('proprio')} />}
              <Toast
                appearance="default"
                detail={t('pages.toasts.texts.hiNoticeMessage')}
                actions={
                  <>
                    <Button label={t('pages.toasts.texts.doSomething')} size="small" format="rectangle" onClick={() => toast.success(t('pages.toasts.texts.done'))} />
                    <Button label={t('pages.toasts.texts.close')} severity="secondary" size="small" format="rectangle" onClick={() => toast.info(t('pages.toasts.texts.justExample'), t('pages.toasts.texts.oneStaysPut'))} />
                  </>
                }
              />
            </div>
          </Block>
        </div>
      </div>

      <Block title={t('pages.toasts.sections.centeredFlex')} description={t('pages.toasts.texts.toastRegularBlockAlign')}>
        <div className="demo-toasts-center">
          <Toast variant="header" appearance="default" icon="bell" title={t('pages.toasts.texts.celkeKole')} time={tc("há 11 min")} detail={t('pages.toasts.texts.hiNoticeMessage')} />
        </div>
      </Block>

      {closed.length > 0 && (
        <div>
          <Button label={t('pages.toasts.texts.reopenClosedToasts')} icon="rotate-cw" appearance="text" format="rectangle" onClick={() => setClosed([])} />
        </div>
      )}
    </div>
  );
}
