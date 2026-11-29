import { Alert, Welcome, Button, Icon, Stat, StatGroup, Status, Table, formatNumber } from '../../src';
import { ORDERS, SEVERITY } from './data';
import { useT } from '../i18n/useT';
import { numberInLanguage } from '../i18n/formats';

const BRL = numberInLanguage({ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function PanelPage({ navigate }: { navigate: (r: string) => void }) {
  const { t, language, tc } = useT();
  const open = ORDERS.filter((p) => p.status === 'Aguardando pagamento' || p.status === 'Pago');
  const sales = ORDERS.filter((p) => p.status !== 'Cancelado').reduce((s, p) => s + p.total, 0);
  const ticket = sales / ORDERS.filter((p) => p.status !== 'Cancelado').length;
  const waiting = ORDERS.filter((p) => p.status === 'Aguardando pagamento').length;

  return (
    <div className="demo-stack">
      <Welcome name="Gabrielly Ribeiro da Silva" role={tc("Gerente comercial")} initials={tc("Comercial")} lastAccess={new Date(Date.now() - 26 * 3600 * 1000)}>
        <Button label={t('pages.dashboard.texts.newOrder')} icon="plus" onClick={() => navigate('/orders/new')} />
      </Welcome>

      <StatGroup>
        <Stat label={t('pages.dashboard.texts.salesMonth')} value={`R$ ${formatNumber(sales, { compact: true , language })}`} icon="chart-line" color="var(--info-solid)" onClick={() => navigate('/orders')}>
          <span style={{ color: 'var(--success-fg)' }}>
            <Icon icon="arrow-up" />
          </span>{t('pages.dashboard.texts.n12VsLastMonth')}</Stat>
        <Stat label={t('pages.dashboard.texts.openOrders')} value={open.length} icon="shopping-cart" color="var(--success-solid)" onClick={() => navigate('/orders')} />
        <Stat label={t('pages.dashboard.texts.activeCustomers')} value={1284} icon="users" color="var(--brand)" />
        <Stat label={t('pages.dashboard.texts.averageTicket')} value={BRL.format(ticket)} icon="wallet" loading />
      </StatGroup>

      <Alert
        severity="warning"
        message={t('pages.dashboard.texts.ordersHaveBeenAwaiting', { waiting })}
        actions={<Button label={t('pages.dashboard.texts.view')} severity="warning" appearance="outline" onClick={() => navigate('/orders')} />}
      />

      <Table
        label={t('pages.dashboard.texts.openOrders')}
        rows={open.slice(0, 5)}
        columns={[
          { field: 'number', label: t('pages.dashboard.texts.order'), featured: true },
          { field: 'customer', label: t('pages.dashboard.texts.customer') },
          { field: 'total', label: t('pages.dashboard.texts.total'), align: 'right', format: (v) => BRL.format(v as number) },
          { field: 'status', label: t('pages.dashboard.texts.status'), render: (p) => <Status label={tc(p.status)} severity={SEVERITY[p.status]} /> },
        ]}
      />
    </div>
  );
}
