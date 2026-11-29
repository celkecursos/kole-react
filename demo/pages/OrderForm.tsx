import { useState } from 'react';
import {
  RowAction,
  Button,
  CepField,
  CpfCnpjField,
  DateField,
  EmailField,
  TimeField,
  IntegerField,
  CheckboxField,
  CurrencyField,
  SelectField,
  PhoneField,
  TextareaField,
  TextField,
  PersonTypeField,
  StateField,
  ChoiceGroup,
  Form,
  FormSection,
  Table,
  isCpfCnpj,
  useToast,
  type FormMenuItem,
} from '../../src';
import type { TextKey } from '../i18n/types';
import { useT, type DemoTranslator } from '../i18n/useT';
import { numberInLanguage } from '../i18n/formats';

const BRL = numberInLanguage({ style: 'currency', currency: 'BRL' });

// Each menu item is its own form, with an independent route and Save button.
const FORMS = [
  { id: 'customer', route: '/orders/new', label: 'Cliente e entrega', icon: 'user' },
  { id: 'items', route: '/orders/new/items', label: 'Itens e valores', icon: 'shopping-cart' },
  { id: 'payment', route: '/orders/new/payment', label: 'Pagamento e prazos', icon: 'wallet' },
] as const;

type FormId = (typeof FORMS)[number]['id'];
/** Each form's label comes from the dictionary (the list above keeps the id and the route). */
const FORM_LABEL: Record<FormId, TextKey> = {
  customer: 'pages.newOrder.texts.customerDelivery',
  items: 'pages.newOrder.texts.itemsAmounts',
  payment: 'pages.newOrder.texts.paymentDeadlines',
};

const PRODUCTS = (t: DemoTranslator['t']) => ([
  { value: 'arroz', label: t('pages.newOrder.texts.type1Rice5'), price: 27.9 },
  { value: 'feijao', label: t('pages.newOrder.texts.pintoBeans1Kg'), price: 8.49 },
  { value: 'cafe', label: t('pages.newOrder.texts.roastedCoffee500G'), price: 18.9 },
  { value: 'detergente', label: t('pages.newOrder.texts.mildDetergent500Ml'), price: 2.79 },
  { value: 'papel', label: t('pages.newOrder.texts.a4PaperReam500'), price: 32.5 },
  { value: 'caneta', label: t('pages.newOrder.texts.ballpointPenBox50'), price: 44.0 },
]);

interface OrderItem {
  id: number;
  product: string;
  quantity: number;
  price: number;
}

export function FormPage({ route, navigate }: { route: string; navigate: (r: string) => void }) {
  const { t, tc } = useT();
  const current: FormId = FORMS.find((x) => x.route === route)?.id ?? 'customer';
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [f, setF] = useState({
    personType: 'J' as 'F' | 'J' | null,
    document: '',
    customer: '',
    email: '',
    phone: '',
    cep: '',
    uf: 'PR' as string | null,
    city: '',
    street: '',
    number: '',
    complement: '',
    district: '',
    product: null as string | null,
    quantity: 1 as number | null,
    price: null as number | null,
    discount: null as number | null,
    shipping: null as number | null,
    payment: 'pix',
    installments: '1' as string | null,
    due: '',
    paid: false,
    orderDate: new Date().toISOString().slice(0, 10),
    delivery: '',
    time: '',
    carrier: null as string | null,
    notes: '',
  });
  const [items, setItems] = useState<OrderItem[]>([
    { id: 1, product: 'Arroz tipo 1 — 5 kg', quantity: 10, price: 27.9 },
    { id: 2, product: 'Café torrado — 500 g', quantity: 6, price: 18.9 },
  ]);
  const change = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
  const total = Math.max(0, subtotal - (f.discount ?? 0) + (f.shipping ?? 0));

  const errors = {
    customer: !f.customer.trim() ? (f.personType === 'J' ? tc('Informe a razão social.') : tc('Informe o nome do cliente.')) : undefined,
    document: !isCpfCnpj(f.document) ? tc('Informe um CPF ou CNPJ válido.') : undefined,
    items: !items.length ? tc('Adicione pelo menos um item.') : undefined,
    delivery: !f.delivery ? tc('Informe a previsão de entrega.') : f.delivery < f.orderDate ? tc('A entrega deve ser depois da data do pedido.') : undefined,
  };
  const pendingByForm: Record<FormId, number> = {
    customer: [errors.customer, errors.document].filter(Boolean).length,
    items: [errors.items].filter(Boolean).length,
    payment: [errors.delivery].filter(Boolean).length,
  };
  const pending = pendingByForm[current];
  const error = (k: keyof typeof errors) => (attempted ? errors[k] : undefined);

  const menu: FormMenuItem[] = FORMS.map((x) => ({
    id: x.id,
    label: t(FORM_LABEL[x.id]),
    icon: x.icon,
    href: `#${x.route}`,
    pendingCount: attempted ? pendingByForm[x.id] : undefined,
  }));

  const addItem = () => {
    const p = PRODUCTS(t).find((x) => x.value === f.product);
    if (!p || !f.quantity) {
      toast.warning(t('pages.newOrder.texts.chooseProductQuantity'));
      return;
    }
    setItems((l) => [...l, { id: Date.now(), product: p.label, quantity: f.quantity!, price: f.price ?? p.price }]);
    setF((x) => ({ ...x, product: null, quantity: 1, price: null }));
  };

  const save = () => {
    setAttempted(true);
    if (pending) {
      toast.warning(t('pages.newOrder.texts.someFieldsNeedFixing'), t('pages.newOrder.texts.fieldSReview', { pending }));
      return;
    }
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success(t('pages.newOrder.texts.saved', { label: t(FORM_LABEL[current]) }), f.customer || undefined);
    }, 1000);
  };

  const isCompany = f.personType === 'J';

  return (
    <Form
      title={t('pages.newOrder.title')}
      icon="shopping-cart"
      breadcrumb={[{ label: t(FORM_LABEL[current]) }]}
      onSave={save}
      onCancel={() => navigate('/orders')}
      saving={saving}
      pendingCount={attempted ? pending : undefined}
      menu={menu}
      menuTitle={t('pages.newOrder.texts.orderDetails')}
      activeMenu={current}
    >
      {current === 'customer' && (
        <>
          <FormSection legend={t('pages.newOrder.sections.customer')} icon="user">
            <PersonTypeField label={t('pages.newOrder.texts.personType')} value={f.personType} onChange={change('personType')} />
            <CpfCnpjField label={isCompany ? t('pages.newOrder.texts.cnpj') : t('pages.newOrder.texts.cpf')} required value={f.document} onChange={change('document')} error={error('document')} />
            <TextField
              className="kl-col-2"
              label={isCompany ? t('pages.newOrder.texts.companyName') : t('pages.newOrder.texts.fullName')}
              required
              value={f.customer}
              onChange={change('customer')}
              error={error('customer')}
            />
            <EmailField className="kl-col-2" label={t('pages.newOrder.texts.email')} value={f.email} onChange={change('email')} tooltip={t('pages.newOrder.texts.receivesOrderConfirmation')} />
            <PhoneField className="kl-col-2" label={t('pages.newOrder.texts.phone')} value={f.phone} onChange={change('phone')} />
          </FormSection>

          <FormSection legend={t('pages.newOrder.sections.shippingAddress')} icon="map-pin">
            <CepField label={t('pages.newOrder.texts.zipCode')} value={f.cep} onChange={change('cep')} />
            <StateField label={t('pages.newOrder.texts.state')} value={f.uf} onChange={change('uf')} />
            <TextField className="kl-col-2" label={t('pages.newOrder.texts.city')} value={f.city} onChange={change('city')} />
            <TextField className="kl-col-2" label={t('pages.newOrder.texts.street')} value={f.street} onChange={change('street')} />
            <TextField label={t('pages.newOrder.texts.number')} value={f.number} onChange={change('number')} />
            <TextField label={t('pages.newOrder.texts.addressLine2')} value={f.complement} onChange={change('complement')} />
            <TextField className="kl-col-2" label={t('pages.newOrder.texts.neighborhood')} value={f.district} onChange={change('district')} />
          </FormSection>
        </>
      )}

      {current === 'items' && (
        <>
          <FormSection
            legend={t('pages.newOrder.sections.orderItems')}
            icon="list"
            actions={<Button label={t('pages.newOrder.texts.addItem')} icon="plus" severity="secondary" appearance="outline" onClick={addItem} />}
          >
            <SelectField
              className="kl-col-2"
              label={t('pages.newOrder.texts.product')}
              withSearch
              options={PRODUCTS(t)}
              value={f.product}
              onChange={(product) => setF((x) => ({ ...x, product, price: PRODUCTS(t).find((p) => p.value === product)?.price ?? null }))}
            />
            <IntegerField label={t('pages.newOrder.texts.quantity')} value={f.quantity} onChange={change('quantity')} />
            <CurrencyField label={t('pages.newOrder.texts.unitPrice')} value={f.price} onChange={change('price')} tooltip={t('pages.newOrder.texts.listPriceYouCan')} />
            <div className="kl-col-full">
              <Table<OrderItem>
                label={t('pages.newOrder.texts.orderItems')}
                rows={items}
                error={error('items')}
                emptyTitle={t('pages.newOrder.texts.noItemsOrder')}
                emptyDescription={t('pages.newOrder.texts.chooseProductAboveClick')}
                actions={(i) => <RowAction icon="trash-2" label={t('pages.newOrder.texts.removeItem')} severity="danger" onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} />}
                columns={[
                  { field: 'product', label: t('pages.newOrder.texts.product'), featured: true },
                  { field: 'quantity', label: t('pages.newOrder.texts.qty'), align: 'right', width: '5rem' },
                  { field: 'price', label: t('pages.newOrder.texts.unitPrice2'), align: 'right', format: (v) => BRL.format(v as number) },
                  { field: 'id', label: t('pages.newOrder.texts.subtotal'), align: 'right', render: (i) => BRL.format(i.quantity * i.price) },
                ]}
              />
            </div>
          </FormSection>

          <FormSection legend={t('pages.newOrder.sections.amounts')} icon="calculator">
            <CurrencyField label={t('pages.newOrder.texts.subtotal')} value={subtotal} disabled tooltip={t('pages.newOrder.texts.itemS', { n: items.length })} />
            <CurrencyField label={t('pages.newOrder.texts.discount')} value={f.discount} onChange={change('discount')} />
            <CurrencyField label={t('pages.newOrder.texts.shipping')} value={f.shipping} onChange={change('shipping')} />
            <CurrencyField label={t('pages.newOrder.texts.orderTotal')} value={total} disabled tooltip={t('pages.newOrder.texts.subtotalDiscountShipping')} />
          </FormSection>
        </>
      )}

      {current === 'payment' && (
        <>
          <FormSection legend={t('pages.newOrder.sections.payment')} icon="wallet">
            <ChoiceGroup
              className="kl-col-2"
              label={t('pages.newOrder.texts.paymentMethod')}
              options={[
                { value: 'pix', label: t('pages.newOrder.texts.pix') },
                { value: 'boleto', label: t('pages.newOrder.texts.bankSlip') },
                { value: 'credito', label: t('pages.newOrder.texts.card') },
                { value: 'prazo', label: t('pages.newOrder.texts.credit') },
              ]}
              value={f.payment}
              onChange={change('payment')}
            />
            <SelectField
              label={t('pages.newOrder.texts.installments')}
              disabled={f.payment !== 'credito' && f.payment !== 'prazo'}
              options={[1, 2, 3, 4, 6, 10, 12].map((n) => ({ value: String(n), label: n === 1 ? t('pages.newOrder.texts.paidFull') : t('pages.newOrder.texts.of', { n, value: BRL.format(total / n) }) }))}
              value={f.installments}
              onChange={change('installments')}
            />
            <DateField label={t('pages.newOrder.texts.dueDate')} value={f.due} onChange={change('due')} />
            <CheckboxField className="kl-col-full" appearance="switch" label={t('pages.newOrder.texts.paymentAlreadyConfirmed')} value={f.paid} onChange={change('paid')} tooltip={t('pages.newOrder.texts.releasesOrderPickingWarehouse')} />
          </FormSection>

          <FormSection legend={t('pages.newOrder.sections.deadlinesDelivery')} icon="truck">
            <DateField label={t('pages.newOrder.texts.orderDate')} value={f.orderDate} onChange={change('orderDate')} />
            <DateField label={t('pages.newOrder.texts.estimatedDelivery')} required value={f.delivery} onChange={change('delivery')} error={error('delivery')} />
            <TimeField label={t('pages.newOrder.texts.deliveryTime')} value={f.time} onChange={change('time')} />
            <SelectField
              label={t('pages.newOrder.texts.carrier')}
              placeholder={t('pages.newOrder.texts.select')}
              options={[
                { value: 'propria', label: t('pages.newOrder.texts.ownDelivery') },
                { value: 'correios', label: t('pages.newOrder.texts.postalService') },
                { value: 'rapida', label: t('pages.newOrder.texts.rapidaLog') },
                { value: 'retirada', label: t('pages.newOrder.texts.storePickup') },
              ]}
              value={f.carrier}
              onChange={change('carrier')}
            />
            <TextareaField className="kl-col-full" label={t('pages.newOrder.texts.notes')} maxLength={300} value={f.notes} onChange={change('notes')} />
          </FormSection>
        </>
      )}
    </Form>
  );
}
