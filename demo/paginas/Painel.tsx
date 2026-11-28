import { Alert, Welcome, Button, Icon, Stat, StatGroup, Status, Table, formatNumber } from '../../src';
import { PEDIDOS, SEVERIDADE } from './dados';
import { useT } from '../i18n/useT';
import { numeroNoIdioma } from '../i18n/formatos';

const BRL = numeroNoIdioma({ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export function PaginaPainel({ navegar }: { navegar: (r: string) => void }) {
  const { t, idioma, tc } = useT();
  const abertos = PEDIDOS.filter((p) => p.situacao === 'Aguardando pagamento' || p.situacao === 'Pago');
  const vendas = PEDIDOS.filter((p) => p.situacao !== 'Cancelado').reduce((s, p) => s + p.total, 0);
  const ticket = vendas / PEDIDOS.filter((p) => p.situacao !== 'Cancelado').length;
  const aguardando = PEDIDOS.filter((p) => p.situacao === 'Aguardando pagamento').length;

  return (
    <div className="demo-pilha">
      <Welcome name="Gabrielly Ribeiro da Silva" role={tc("Gerente comercial")} initials={tc("Comercial")} lastAccess={new Date(Date.now() - 26 * 3600 * 1000)}>
        <Button label={t('paginas.painel.textos.novoPedido')} icon="plus" onClick={() => navegar('/pedidos/novo')} />
      </Welcome>

      <StatGroup>
        <Stat label={t('paginas.painel.textos.vendasDoMes')} value={`R$ ${formatNumber(vendas, { compact: true , language: idioma })}`} icon="chart-line" color="var(--info-solid)" onClick={() => navegar('/pedidos')}>
          <span style={{ color: 'var(--success-fg)' }}>
            <Icon icon="arrow-up" />
          </span>{t('paginas.painel.textos.t12SobreOMes')}</Stat>
        <Stat label={t('paginas.painel.textos.pedidosAbertos')} value={abertos.length} icon="shopping-cart" color="var(--success-solid)" onClick={() => navegar('/pedidos')} />
        <Stat label={t('paginas.painel.textos.clientesAtivos')} value={1284} icon="users" color="var(--brand)" />
        <Stat label={t('paginas.painel.textos.ticketMedio')} value={BRL.format(ticket)} icon="wallet" loading />
      </StatGroup>

      <Alert
        severity="warning"
        message={t('paginas.painel.textos.aguardandoPedidosAguardamConfirmacao', { aguardando })}
        actions={<Button label={t('paginas.painel.textos.ver')} severity="warning" appearance="outline" onClick={() => navegar('/pedidos')} />}
      />

      <Table
        label={t('paginas.painel.textos.pedidosAbertos')}
        rows={abertos.slice(0, 5)}
        columns={[
          { field: 'numero', label: t('paginas.painel.textos.pedido'), featured: true },
          { field: 'cliente', label: t('paginas.painel.textos.cliente') },
          { field: 'total', label: t('paginas.painel.textos.total'), align: 'right', format: (v) => BRL.format(v as number) },
          { field: 'situacao', label: t('paginas.painel.textos.situacao'), render: (p) => <Status label={tc(p.situacao)} severity={SEVERIDADE[p.situacao]} /> },
        ]}
      />
    </div>
  );
}
