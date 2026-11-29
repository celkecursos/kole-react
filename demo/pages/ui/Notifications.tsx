import { useState } from 'react';
import { Button, PageHeader, Loading, EmptyState, useConfirm, useToast } from '../../../src';
import { Block } from '../Block';
import { useT } from '../../i18n/useT';

export function NotificationsPage() {
  const { t, tc } = useT();
  const toast = useToast();
  const confirm = useConfirm();
  const [lock, setLock] = useState(false);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.notifications.title')} icon="bell" breadcrumb />

      <Block title={t('pages.notifications.sections.toasts')} description={t('pages.notifications.texts.theyAppearCornerGo')}>
        <div className="demo-line">
          <Button label={t('pages.notifications.texts.success')} severity="success" appearance="outline" onClick={() => toast.success(t('pages.notifications.texts.recordSaved'), t('pages.notifications.texts.changesWereSaved'))} />
          <Button label={t('pages.notifications.texts.information')} appearance="outline" onClick={() => toast.info(t('pages.notifications.texts.syncing'))} />
          <Button label={t('pages.notifications.texts.warning')} severity="warning" appearance="outline" onClick={() => toast.warning(t('pages.notifications.texts.sessionExpires5Minutes'))} />
          <Button label={t('pages.notifications.texts.error')} severity="danger" appearance="outline" onClick={() => toast.danger(t('pages.notifications.texts.failedSave'), t('pages.notifications.texts.tryAgain'))} />
          <Button
            label={t('pages.notifications.texts.doesntCloseOwn')}
            severity="secondary"
            appearance="outline"
            onClick={() => toast.show({ severity: 'info', title: t('pages.notifications.texts.importProgress'), detail: t('pages.notifications.texts.closeWheneverYouLike'), duration: 0 })}
          />
        </div>
      </Block>

      <Block title={t('pages.notifications.sections.confirmations')} description={t('pages.notifications.texts.useconfirmacaoReturnsPromiseAnswer')}>
        <div className="demo-line">
          <Button
            label={t('pages.notifications.texts.confirmar')}
            severity="secondary"
            onClick={async () => {
              const ok = await confirm({ title: t('pages.notifications.texts.sendOrderCustomer'), message: t('pages.notifications.texts.customerGetsSummaryEmail'), acceptLabel: tc('Enviar') });
              toast.info(ok ? t('pages.notifications.texts.confirmed') : t('pages.notifications.texts.cancelled'));
            }}
          />
          <Button
            label={t('pages.notifications.texts.confirmRemove')}
            icon="trash-2"
            severity="danger"
            appearance="outline"
            onClick={async () => toast.info((await confirm.remove({ message: t('pages.notifications.texts.fiatStradaQbx7h42') })) ? t('pages.notifications.texts.removed') : t('pages.notifications.texts.cancelled'))}
          />
          <Button
            label={t('pages.notifications.texts.confirmNotify')}
            icon="info"
            severity="secondary"
            onClick={() => confirm.notify({ title: t('pages.notifications.texts.deadlinePassed'), message: t('pages.notifications.texts.appealPeriodEndedYesterday'), severity: 'warning' })}
          />
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.notifications.sections.blockingLoader')} description={t('pages.notifications.texts.coversWholeScreenWhile')}>
          <div>
            <Button
              label={t('pages.notifications.texts.process')}
              icon="refresh-cw"
              severity="secondary"
              onClick={() => {
                setLock(true);
                setTimeout(() => setLock(false), 1800);
              }}
            />
          </div>
        </Block>
        <Block title={t('pages.notifications.sections.emptyState')} description={t('pages.notifications.texts.whenListHasNothing')}>
          <EmptyState title={t('pages.notifications.texts.noItemsOrder')} description={t('pages.notifications.texts.addProductsCustomerBought')}>
            <Button label={t('pages.notifications.texts.addItem')} icon="plus" onClick={() => toast.info(t('pages.notifications.texts.addItem'))} />
          </EmptyState>
        </Block>
      </div>

      {lock && <Loading blocking message={t('pages.notifications.texts.processing')} />}
    </div>
  );
}
