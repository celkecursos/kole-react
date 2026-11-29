import { useState } from 'react';
import {
  Button,
  PageHeader,
  CheckboxField,
  SelectField,
  TextField,
  Card,
  Details,
  Dialog,
  ChoiceGroup,
  Form,
  FormSection,
  Status,
  useToast,
  type DialogSize,
} from '../../../src';
import { Block } from '../Block';
import { useT, type DemoTranslator } from '../../i18n/useT';

const DIALOG_SIZES = (t: DemoTranslator['t']): { value: DialogSize; label: string; width: string }[] => ([
  { value: 'small', label: t('pages.dialogs.texts.small'), width: '28rem (448px)' },
  { value: 'medium', label: t('pages.dialogs.texts.medium'), width: '42rem (672px)' },
  { value: 'large', label: t('pages.dialogs.texts.large'), width: '60rem (960px)' },
  { value: 'full', label: t('pages.dialogs.texts.fullScreen'), width: '96% da tela × 90% de altura' },
]);

export function DialogsPage() {
  const { t: tx, tc } = useT();
  const { t } = useT();
  const toast = useToast();
  const [details, setDetails] = useState(false);
  const [formModal, setFormModal] = useState(false);
  const [side, setSide] = useState(false);
  const [sizeDlg, setSizeDlg] = useState<DialogSize | null>(null);
  const [toneDlg, setToneDlg] = useState<'light' | 'dark'>('light');
  const [dismissibleDlg, setDismissibleDlg] = useState(true);
  const currentDlg = DIALOG_SIZES(t).find((t) => t.value === sizeDlg);

  return (
    <div className="demo-stack">
      <PageHeader title={t('pages.dialogs.title')} icon="app-window" breadcrumb />

      <Block title={t('pages.dialogs.sections.sizesToneClosing')} description={t('pages.dialogs.texts.chooseHeaderToneWhether')}>
        <div className="demo-line">
          <ChoiceGroup
            label={t('pages.dialogs.texts.headerTone')}
            options={[
              { value: 'light', label: t('pages.dialogs.texts.light') },
              { value: 'dark', label: t('pages.dialogs.texts.dark') },
            ]}
            value={toneDlg}
            onChange={setToneDlg}
          />
          <CheckboxField appearance="switch" label={t('pages.dialogs.texts.closeEscOutsideClick')} value={dismissibleDlg} onChange={setDismissibleDlg} />
        </div>
        <div className="demo-line">
          {DIALOG_SIZES(t).map((t) => (
            <Button key={t.value} label={tc(t.label)} icon="app-window" severity="secondary" onClick={() => setSizeDlg(t.value)} />
          ))}
        </div>
      </Block>

      <div className="demo-columns">
        <Block title={t('pages.dialogs.sections.recordDetails')} description={t('pages.dialogs.texts.readOnlyContentActions')}>
          <div>
            <Button label={t('pages.dialogs.texts.viewOrder')} icon="shopping-cart" severity="secondary" onClick={() => setDetails(true)} />
          </div>
        </Block>
        <Block title={t('pages.dialogs.sections.formModal')} description={<>Form com arranjo=&quot;modal&quot;: seções, Cancelar e Salvar prontos.</>}>
          <div>
            <Button label={t('pages.dialogs.texts.newProduct')} icon="plus" severity="secondary" onClick={() => setFormModal(true)} />
          </div>
        </Block>
        <Block title={t('pages.dialogs.sections.sidePanel')} description={<>aparencia=&quot;lateral&quot; desliza da direita.</>}>
          <div>
            <Button label={t('pages.dialogs.texts.notifications')} icon="panel-right" severity="secondary" onClick={() => setSide(true)} />
          </div>
        </Block>
      </div>

      <Dialog
        open={details}
        onClose={() => setDetails(false)}
        title={t('pages.dialogs.texts.orderDetails')}
        icon="shopping-cart"
        footer={
          <>
            <Button label={t('pages.dialogs.texts.close')} severity="secondary" onClick={() => setDetails(false)} />
            <Button label={t('pages.dialogs.texts.edit')} icon="pencil" onClick={() => setDetails(false)} />
          </>
        }
      >
        <div className="demo-grid">
          <Details label={t('pages.dialogs.texts.order')} value="PED-2026-0042" />
          <Details label={t('pages.dialogs.texts.customer')} value="Mercado Bom Preço" />
          <Details label={t('pages.dialogs.texts.payment')} value="Pix" />
          <Details label={t('pages.dialogs.texts.items')} value="16" />
          <Details label={t('pages.dialogs.texts.delivery')} value="15/11/2026" />
          <Details label={t('pages.dialogs.texts.status')}>
            <Status label={t('pages.dialogs.texts.paid')} severity="info" />
          </Details>
        </div>
      </Dialog>

      <Form
        layout="modal"
        open={formModal}
        title={t('pages.dialogs.texts.newProduct')}
        icon="package"
        size="medium"
        onCancel={() => setFormModal(false)}
        onSave={() => {
          setFormModal(false);
          toast.success(t('pages.dialogs.texts.productSaved'));
        }}
      >
        <FormSection legend={t('pages.dialogs.sections.productDetails')} icon="package">
          <TextField className="kl-col-2" label={t('pages.dialogs.texts.productName')} required />
          <SelectField
            label={t('pages.dialogs.texts.category')}
            options={[
              { value: 'ali', label: t('pages.dialogs.texts.food') },
              { value: 'beb', label: t('pages.dialogs.texts.drinks') },
              { value: 'lim', label: t('pages.dialogs.texts.cleaning') },
            ]}
          />
        </FormSection>
        <FormSection legend={t('pages.dialogs.sections.variants')} icon="list" actions={<Button label={t('pages.dialogs.texts.add')} icon="plus" severity="secondary" appearance="text" />}>
          <TextField className="kl-col-full" label={t('pages.dialogs.texts.sizeFlavor')} />
        </FormSection>
      </Form>

      <Dialog
        open={side}
        onClose={() => setSide(false)}
        appearance="side"
        size="small"
        title={t('pages.dialogs.texts.notifications')}
        icon="bell"
        footer={<Button label={t('pages.dialogs.texts.markAllRead')} severity="secondary" onClick={() => setSide(false)} />}
      >
        <div className="demo-stack-p">
          {[tc('Pagamento confirmado — PED-2026-0042'), tc('Novo cliente cadastrado'), tc('Estoque baixo — Café 500 g'), tc('Entrega concluída — PED-2026-0038')].map((t, i) => (
            <Card key={t}>
              <div className="demo-card-title" style={{ marginBottom: 0 }}>
                {t}
              </div>
              <span style={{ fontSize: 'var(--fs-caption)', color: 'var(--t4)' }}>{tx('pages.dialogs.texts.minAgo', { n: i * 15 + 5 })}</span>
            </Card>
          ))}
        </div>
      </Dialog>

      <Dialog
        open={!!currentDlg}
        onClose={() => setSizeDlg(null)}
        title={t('pages.dialogs.texts.dialog', { v: currentDlg?.label.toLowerCase() ?? '' })}
        icon="app-window"
        size={sizeDlg ?? 'medium'}
        tone={toneDlg}
        dismissible={dismissibleDlg}
        footer={
          <>
            <Button label={t('pages.dialogs.texts.cancel')} severity="secondary" onClick={() => setSizeDlg(null)} />
            <Button label={t('pages.dialogs.texts.confirm')} icon="check" onClick={() => setSizeDlg(null)} />
          </>
        }
      >
        <div className="demo-stack-p">
          <code>
            {`<Dialogo tamanho="${sizeDlg}"${toneDlg === 'dark' ? ' tom="escuro"' : ''}${dismissibleDlg ? '' : ' dispensavel={false}'} />`}
          </code>
          <div className="demo-grid">
            <Details label={t('pages.dialogs.texts.size')} value={currentDlg?.label} />
            <Details label={t('pages.dialogs.texts.maxWidth')} value={currentDlg?.width} />
            <Details label={t('pages.dialogs.texts.tone')} value={toneDlg === 'dark' ? tc('Escuro') : tc('Claro')} />
            <Details label={t('pages.dialogs.texts.escOutsideClick')} value={dismissibleDlg ? tc('Fecha') : tc('Não fecha')} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}
