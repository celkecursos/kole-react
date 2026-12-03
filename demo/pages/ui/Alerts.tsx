import { useState } from 'react';
import { Alert, Avatar, Button, PageHeader, type AlertColor } from '../../../src';
import { Block, portrait } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';
import { rich } from '../../i18n/rich';

const COLORS: { color: AlertColor; name: string }[] = [
  { color: 'primary', name: 'principal' },
  { color: 'accent', name: 'de destaque' },
  { color: 'success', name: 'de sucesso' },
  { color: 'danger', name: 'de erro' },
  { color: 'warning', name: 'de atenção' },
  { color: 'info', name: 'informativo' },
  { color: 'neutral', name: 'neutro' },
];

const MAIN = COLORS.filter((c) => ['primary', 'accent', 'warning', 'danger'].includes(c.color));

const PEOPLE = (t: DemoTranslator['t']) => ([
  { name: t('pages.alerts.texts.anaPereira'), color: '#1f5fe0' },
  { name: t('pages.alerts.texts.brunoLima'), color: '#f7931e' },
  { name: t('pages.alerts.texts.carlaDias'), color: '#15803d' },
  { name: t('pages.alerts.texts.danielMoreira'), color: '#b42318' },
]);

export function AlertsPage() {
  const { t, tc } = useT();
  const [alive, setAlive] = useState<number[]>([]);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.alerts.title')} icon="triangle-alert" breadcrumb />

      <div className="demo-columns">
        <Block title={t('pages.alerts.sections.default')}>
          {COLORS.map((c) => (
            <Alert key={c.color} severity={c.color} icon={false} message={t('pages.alerts.texts.simpleAlertCheckOut', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.links')}>
          {COLORS.map((c) => (
            <Alert key={c.color} severity={c.color} icon={false}>{t('pages.alerts.texts.alert', { name: tc(c.name) })}<a href="#/ui/alerts">{t('pages.alerts.texts.sampleLink')}</a>{t('pages.alerts.texts.clickIfYouLike')}</Alert>
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.solid')}>
          {COLORS.map((c) => (
            <Alert key={c.color} severity={c.color} appearance="solid" icon={false} dismissible message={t('pages.alerts.texts.solidAlertCheckOut', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.outline')}>
          {COLORS.map((c) => (
            <Alert key={c.color} severity={c.color} appearance="outline" icon={false} dismissible message={t('pages.alerts.texts.outlineAlertCheckOut', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.dismissible')} description={t('pages.alerts.texts.removesAlertScreen')}>
          <Alert severity="warning" icon={false} dismissible>{rich(t('pages.alerts.texts.attentionCheckDeliveryFields'))}</Alert>
        </Block>

        <Block title={t('pages.alerts.sections.liveExample')} description={t('pages.alerts.texts.eachClickCreatesNew')}>
          <div>
            <Button label={t('pages.alerts.texts.showAlert')} icon="plus" onClick={() => setAlive((l) => [...l, Date.now()])} />
          </div>
          {alive.map((id, i) => (
            <Alert
              key={id}
              severity="success"
              icon="circle-check"
              message={t('pages.alerts.texts.orderPed2026Saved', { value: String(60 + i).padStart(4, '0') })}
              onClose={() => setAlive((l) => l.filter((x) => x !== id))}
            />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.roundedSolid')}>
          {MAIN.map((c) => (
            <Alert key={c.color} severity={c.color} appearance="solid" format="pill" icon={false} dismissible message={t('pages.alerts.texts.roundedSolidAlertCheck', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.roundedOutline')}>
          {MAIN.map((c) => (
            <Alert key={c.color} severity={c.color} appearance="outline" format="pill" icon={false} dismissible message={t('pages.alerts.texts.roundedOutlineAlertCheck', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.solidShadows')}>
          {(['primary', 'accent'] as const).flatMap((color) =>
            (['small', 'medium', 'large'] as const).map((s) => (
              <Alert key={color + s} severity={color} appearance="solid" shadow={s} icon={false} dismissible message={t('pages.alerts.texts.solidAlertShadow', { s })} />
            )),
          )}
        </Block>

        <Block title={t('pages.alerts.sections.defaultShadows')}>
          {(['primary', 'accent'] as const).flatMap((color) =>
            (['small', 'medium', 'large'] as const).map((s) => (
              <Alert key={color + s} severity={color} shadow={s} icon={false} message={t('pages.alerts.texts.alertShadow', { s })} />
            )),
          )}
        </Block>

        <Block title={t('pages.alerts.sections.roundedDefault')}>
          {MAIN.map((c) => (
            <Alert key={c.color} severity={c.color} format="pill" icon={false} dismissible message={t('pages.alerts.texts.roundedAlertCheckOut', { name: tc(c.name) })} />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.roundedHighlighted')}>
          {MAIN.map((c) => (
            <Alert
              key={c.color}
              severity={c.color}
              format="pill"
              icon={false}
              dismissible
              closeButton="circle"
              message={t('pages.alerts.texts.roundedAlertCheckOut', { name: tc(c.name) })}
            />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.icons')}>
          <Alert severity="primary" message={t('pages.alerts.texts.sampleAlertIcon')} />
          <Alert severity="success" message={t('pages.alerts.texts.paymentConfirmed')} />
          <Alert severity="warning" message={t('pages.alerts.texts.coffeeStockBelowMinimum')} />
          <Alert severity="danger" message={t('pages.alerts.texts.failedIssueInvoice')} />
        </Block>

        <Block title={t('pages.alerts.sections.accentSideBorder')}>
          <Alert severity="primary" appearance="accent" shadow="small" dismissible message={t('pages.alerts.texts.primaryAlertIcon')} />
          <Alert severity="success" appearance="accent" shadow="small" dismissible message={t('pages.alerts.texts.successAlertIcon')} />
          <Alert severity="warning" appearance="accent" shadow="small" dismissible message={t('pages.alerts.texts.warningAlertIcon')} />
          <Alert severity="danger" appearance="accent" shadow="small" dismissible message={t('pages.alerts.texts.errorAlertIcon')} />
        </Block>

        <Block title={t('pages.alerts.sections.image')}>
          {PEOPLE(t).map((p, i) => (
            <Alert
              key={p.name}
              severity={MAIN[i].color}
              format="pill"
              dismissible
              media={<Avatar name={tc(p.name)} photo={portrait(p.color, p.name[0])} size="1.75rem" />}
              message={t('pages.alerts.texts.commentedOrderPed2026', { name: p.name, v: 42 + i })}
            />
          ))}
        </Block>

        <Block title={t('pages.alerts.sections.imagesDifferentSizes')}>
          {PEOPLE(t).map((p, i) => (
            <Alert
              key={p.name}
              severity={MAIN[i].color}
              dismissible
              media={<Avatar name={tc(p.name)} photo={portrait(p.color, p.name[0])} format="square" size={`${1.5 + i * 0.5}rem`} />}
              message={t('pages.alerts.texts.updatedCustomerRecord', { name: p.name })}
            />
          ))}
        </Block>
      </div>

      <div className="demo-columns-4">
        <Alert
          severity="primary"
          appearance="solid"
          title={t('pages.alerts.texts.informationAlert')}
          message={t('pages.alerts.texts.theresNewVersionPrice')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.notNow')}</a>
              <a href="#/ui/alerts">{t('pages.alerts.texts.open')}</a>
            </>
          }
        />
        <Alert severity="accent" appearance="solid" title={t('pages.alerts.texts.accentAlert')} message={t('pages.alerts.texts.monthlyTarget92Reached')} dismissible actions={<a href="#/ui/alerts">{t('pages.alerts.texts.close')}</a>} />
        <Alert
          severity="warning"
          appearance="solid"
          title={t('pages.alerts.texts.warningAlert')}
          message={t('pages.alerts.texts.n3OrdersWithoutPayment')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.ignore')}</a>
              <a href="#/orders">{t('pages.alerts.texts.view')}</a>
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="solid"
          title={t('pages.alerts.texts.errorAlert')}
          message={t('pages.alerts.texts.bankIntegrationFailed')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.close')}</a>
              <a href="#/ui/alerts">{t('pages.alerts.texts.tryAgain')}</a>
            </>
          }
        />
        <Alert
          severity="primary"
          appearance="outline"
          title={t('pages.alerts.texts.informationAlert')}
          message={t('pages.alerts.texts.theresNewVersionPrice')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.notNow')}</a>
              <a href="#/ui/alerts">{t('pages.alerts.texts.open')}</a>
            </>
          }
        />
        <Alert severity="success" appearance="outline" title={t('pages.alerts.texts.successAlert')} message={t('pages.alerts.texts.dailyBackupCompleted')} dismissible actions={<a href="#/ui/alerts">{t('pages.alerts.texts.close')}</a>} />
        <Alert
          severity="warning"
          appearance="outline"
          title={t('pages.alerts.texts.warningAlert')}
          message={t('pages.alerts.texts.digitalCertificateExpires10')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.later')}</a>
              <a href="#/ui/alerts">{t('pages.alerts.texts.renew')}</a>
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="outline"
          title={t('pages.alerts.texts.errorAlert')}
          message={t('pages.alerts.texts.emailCustomerCouldNot')}
          dismissible
          actions={
            <>
              <a href="#/ui/alerts">{t('pages.alerts.texts.close')}</a>
              <a href="#/ui/alerts">{t('pages.alerts.texts.resend')}</a>
            </>
          }
        />
      </div>

      <Block title={t('pages.alerts.sections.additionalContent')}>
        <div className="demo-columns">
          {(['primary', 'accent', 'success', 'warning'] as const).map((color) => (
            <Alert key={color} severity={color} appearance="band" icon={false} title={t('pages.alerts.texts.thanksLettingUsKnow')} dismissible>{t('pages.alerts.texts.weReceivedReportAbout')}<a href="#/ui/alerts">{t('pages.alerts.texts.followSupport')}</a>.
            </Alert>
          ))}
        </div>
      </Block>

      <div className="demo-columns-4">
        <Alert
          severity="primary"
          appearance="card"
          icon="info"
          title={t('pages.alerts.texts.information')}
          message={t('pages.alerts.texts.alertShowsInformationRelated')}
          dismissible
          actions={
            <>
              <Button label={t('pages.alerts.texts.decline')} severity="danger" appearance="outline" />
              <Button label={t('pages.alerts.texts.accept')} />
            </>
          }
        />
        <Alert
          severity="success"
          appearance="card"
          title={t('pages.alerts.texts.confirmed')}
          message={t('pages.alerts.texts.alertConfirmsOperationWas')}
          dismissible
          actions={<Button label={t('pages.alerts.texts.close')} severity="success" />}
        />
        <Alert
          severity="warning"
          appearance="card"
          title={t('pages.alerts.texts.attention')}
          message={t('pages.alerts.texts.alertWarnsAboutSomething')}
          dismissible
          actions={
            <>
              <Button label={t('pages.alerts.texts.back')} severity="secondary" appearance="outline" />
              <Button label={t('pages.alerts.texts.continue')} severity="warning" />
            </>
          }
        />
        <Alert
          severity="danger"
          appearance="card"
          icon="circle-alert"
          title={t('pages.alerts.texts.error')}
          message={t('pages.alerts.texts.alertWarnsAboutAction')}
          dismissible
          actions={<Button label={t('pages.alerts.texts.delete')} icon="trash-2" severity="danger" />}
        />
      </div>
    </div>
  );
}
