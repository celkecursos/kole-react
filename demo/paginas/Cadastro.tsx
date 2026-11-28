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
import type { ChaveTexto } from '../i18n/tipos';
import { useT, type TradutorDemo } from '../i18n/useT';
import { numeroNoIdioma } from '../i18n/formatos';

const BRL = numeroNoIdioma({ style: 'currency', currency: 'BRL' });

// Cada item do menu é um formulário próprio, com rota e botão Salvar independentes.
const FORMULARIOS = [
  { id: 'cliente', rota: '/pedidos/novo', label: 'Cliente e entrega', icone: 'user' },
  { id: 'itens', rota: '/pedidos/novo/itens', label: 'Itens e valores', icone: 'shopping-cart' },
  { id: 'pagamento', rota: '/pedidos/novo/pagamento', label: 'Pagamento e prazos', icone: 'wallet' },
] as const;

type IdFormulario = (typeof FORMULARIOS)[number]['id'];
/** O rótulo de cada formulário vem do dicionário (a lista acima guarda o id e a rota). */
const ROTULO_FORMULARIO: Record<IdFormulario, ChaveTexto> = {
  cliente: 'paginas.novoPedido.textos.clienteEEntrega',
  itens: 'paginas.novoPedido.textos.itensEValores',
  pagamento: 'paginas.novoPedido.textos.pagamentoEPrazos',
};

const PRODUTOS = (t: TradutorDemo['t']) => ([
  { value: 'arroz', label: t('paginas.novoPedido.textos.arrozTipo15'), preco: 27.9 },
  { value: 'feijao', label: t('paginas.novoPedido.textos.feijaoCarioca1Kg'), preco: 8.49 },
  { value: 'cafe', label: t('paginas.novoPedido.textos.cafeTorrado500G'), preco: 18.9 },
  { value: 'detergente', label: t('paginas.novoPedido.textos.detergenteNeutro500Ml'), preco: 2.79 },
  { value: 'papel', label: t('paginas.novoPedido.textos.papelA4Resma500'), preco: 32.5 },
  { value: 'caneta', label: t('paginas.novoPedido.textos.canetaEsferograficaCx50'), preco: 44.0 },
]);

interface ItemPedido {
  id: number;
  produto: string;
  quantidade: number;
  preco: number;
}

export function PaginaCadastro({ rota, navegar }: { rota: string; navegar: (r: string) => void }) {
  const { t, tc } = useT();
  const atual: IdFormulario = FORMULARIOS.find((x) => x.rota === rota)?.id ?? 'cliente';
  const toast = useToast();
  const [salvando, setSalvando] = useState(false);
  const [tentou, setTentou] = useState(false);
  const [f, setF] = useState({
    tipoPessoa: 'J' as 'F' | 'J' | null,
    documento: '',
    cliente: '',
    email: '',
    telefone: '',
    cep: '',
    uf: 'PR' as string | null,
    cidade: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    produto: null as string | null,
    quantidade: 1 as number | null,
    preco: null as number | null,
    desconto: null as number | null,
    frete: null as number | null,
    pagamento: 'pix',
    parcelas: '1' as string | null,
    vencimento: '',
    pago: false,
    dataPedido: new Date().toISOString().slice(0, 10),
    entrega: '',
    horario: '',
    transportadora: null as string | null,
    observacoes: '',
  });
  const [itens, setItens] = useState<ItemPedido[]>([
    { id: 1, produto: 'Arroz tipo 1 — 5 kg', quantidade: 10, preco: 27.9 },
    { id: 2, produto: 'Café torrado — 500 g', quantidade: 6, preco: 18.9 },
  ]);
  const mudar = <K extends keyof typeof f>(k: K) => (v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const subtotal = itens.reduce((s, i) => s + i.quantidade * i.preco, 0);
  const total = Math.max(0, subtotal - (f.desconto ?? 0) + (f.frete ?? 0));

  const erros = {
    cliente: !f.cliente.trim() ? (f.tipoPessoa === 'J' ? tc('Informe a razão social.') : tc('Informe o nome do cliente.')) : undefined,
    documento: !isCpfCnpj(f.documento) ? tc('Informe um CPF ou CNPJ válido.') : undefined,
    itens: !itens.length ? tc('Adicione pelo menos um item.') : undefined,
    entrega: !f.entrega ? tc('Informe a previsão de entrega.') : f.entrega < f.dataPedido ? tc('A entrega deve ser depois da data do pedido.') : undefined,
  };
  const pendenciasPorForm: Record<IdFormulario, number> = {
    cliente: [erros.cliente, erros.documento].filter(Boolean).length,
    itens: [erros.itens].filter(Boolean).length,
    pagamento: [erros.entrega].filter(Boolean).length,
  };
  const pendencias = pendenciasPorForm[atual];
  const erro = (k: keyof typeof erros) => (tentou ? erros[k] : undefined);

  const menu: FormMenuItem[] = FORMULARIOS.map((x) => ({
    id: x.id,
    label: t(ROTULO_FORMULARIO[x.id]),
    icon: x.icone,
    href: `#${x.rota}`,
    pendingCount: tentou ? pendenciasPorForm[x.id] : undefined,
  }));

  const adicionarItem = () => {
    const p = PRODUTOS(t).find((x) => x.value === f.produto);
    if (!p || !f.quantidade) {
      toast.warning(t('paginas.novoPedido.textos.escolhaOProdutoE'));
      return;
    }
    setItens((l) => [...l, { id: Date.now(), produto: p.label, quantidade: f.quantidade!, preco: f.preco ?? p.preco }]);
    setF((x) => ({ ...x, produto: null, quantidade: 1, preco: null }));
  };

  const salvar = () => {
    setTentou(true);
    if (pendencias) {
      toast.warning(t('paginas.novoPedido.textos.haCamposACorrigir'), t('paginas.novoPedido.textos.pendenciasCampoSA', { pendencias }));
      return;
    }
    setSalvando(true);
    setTimeout(() => {
      setSalvando(false);
      toast.success(t('paginas.novoPedido.textos.rotuloSalvo', { rotulo: t(ROTULO_FORMULARIO[atual]) }), f.cliente || undefined);
    }, 1000);
  };

  const juridica = f.tipoPessoa === 'J';

  return (
    <Form
      title={t('paginas.novoPedido.titulo')}
      icon="shopping-cart"
      breadcrumb={[{ label: t(ROTULO_FORMULARIO[atual]) }]}
      onSave={salvar}
      onCancel={() => navegar('/pedidos')}
      saving={salvando}
      pendingCount={tentou ? pendencias : undefined}
      menu={menu}
      menuTitle={t('paginas.novoPedido.textos.cadastroDoPedido')}
      activeMenu={atual}
    >
      {atual === 'cliente' && (
        <>
          <FormSection legend={t('paginas.novoPedido.secoes.cliente')} icon="user">
            <PersonTypeField label={t('paginas.novoPedido.textos.tipoDePessoa')} value={f.tipoPessoa} onChange={mudar('tipoPessoa')} />
            <CpfCnpjField label={juridica ? t('paginas.novoPedido.textos.cnpj') : t('paginas.novoPedido.textos.cpf')} required value={f.documento} onChange={mudar('documento')} error={erro('documento')} />
            <TextField
              className="kl-col-2"
              label={juridica ? t('paginas.novoPedido.textos.razaoSocial') : t('paginas.novoPedido.textos.nomeCompleto')}
              required
              value={f.cliente}
              onChange={mudar('cliente')}
              error={erro('cliente')}
            />
            <EmailField className="kl-col-2" label={t('paginas.novoPedido.textos.eMail')} value={f.email} onChange={mudar('email')} tooltip={t('paginas.novoPedido.textos.recebeAConfirmacaoDo')} />
            <PhoneField className="kl-col-2" label={t('paginas.novoPedido.textos.telefone')} value={f.telefone} onChange={mudar('telefone')} />
          </FormSection>

          <FormSection legend={t('paginas.novoPedido.secoes.enderecoEntrega')} icon="map-pin">
            <CepField label={t('paginas.novoPedido.textos.cep')} value={f.cep} onChange={mudar('cep')} />
            <StateField label={t('paginas.novoPedido.textos.uf')} value={f.uf} onChange={mudar('uf')} />
            <TextField className="kl-col-2" label={t('paginas.novoPedido.textos.cidade')} value={f.cidade} onChange={mudar('cidade')} />
            <TextField className="kl-col-2" label={t('paginas.novoPedido.textos.logradouro')} value={f.logradouro} onChange={mudar('logradouro')} />
            <TextField label={t('paginas.novoPedido.textos.numero')} value={f.numero} onChange={mudar('numero')} />
            <TextField label={t('paginas.novoPedido.textos.complemento')} value={f.complemento} onChange={mudar('complemento')} />
            <TextField className="kl-col-2" label={t('paginas.novoPedido.textos.bairro')} value={f.bairro} onChange={mudar('bairro')} />
          </FormSection>
        </>
      )}

      {atual === 'itens' && (
        <>
          <FormSection
            legend={t('paginas.novoPedido.secoes.itens')}
            icon="list"
            actions={<Button label={t('paginas.novoPedido.textos.adicionarItem')} icon="plus" severity="secondary" appearance="outline" onClick={adicionarItem} />}
          >
            <SelectField
              className="kl-col-2"
              label={t('paginas.novoPedido.textos.produto')}
              withSearch
              options={PRODUTOS(t)}
              value={f.produto}
              onChange={(produto) => setF((x) => ({ ...x, produto, preco: PRODUTOS(t).find((p) => p.value === produto)?.preco ?? null }))}
            />
            <IntegerField label={t('paginas.novoPedido.textos.quantidade')} value={f.quantidade} onChange={mudar('quantidade')} />
            <CurrencyField label={t('paginas.novoPedido.textos.precoUnitario')} value={f.preco} onChange={mudar('preco')} tooltip={t('paginas.novoPedido.textos.precoDeTabelaPode')} />
            <div className="kl-col-full">
              <Table<ItemPedido>
                label={t('paginas.novoPedido.textos.itensDoPedido')}
                rows={itens}
                error={erro('itens')}
                emptyTitle={t('paginas.novoPedido.textos.nenhumItemNoPedido')}
                emptyDescription={t('paginas.novoPedido.textos.escolhaUmProdutoAcima')}
                actions={(i) => <RowAction icon="trash-2" label={t('paginas.novoPedido.textos.removerItem')} severity="danger" onClick={() => setItens((l) => l.filter((x) => x.id !== i.id))} />}
                columns={[
                  { field: 'produto', label: t('paginas.novoPedido.textos.produto'), featured: true },
                  { field: 'quantidade', label: t('paginas.novoPedido.textos.qtd'), align: 'right', width: '5rem' },
                  { field: 'preco', label: t('paginas.novoPedido.textos.precoUnit'), align: 'right', format: (v) => BRL.format(v as number) },
                  { field: 'id', label: t('paginas.novoPedido.textos.subtotal'), align: 'right', render: (i) => BRL.format(i.quantidade * i.preco) },
                ]}
              />
            </div>
          </FormSection>

          <FormSection legend={t('paginas.novoPedido.secoes.valores')} icon="calculator">
            <CurrencyField label={t('paginas.novoPedido.textos.subtotal')} value={subtotal} disabled tooltip={t('paginas.novoPedido.textos.nItemNs', { n: itens.length })} />
            <CurrencyField label={t('paginas.novoPedido.textos.desconto')} value={f.desconto} onChange={mudar('desconto')} />
            <CurrencyField label={t('paginas.novoPedido.textos.frete')} value={f.frete} onChange={mudar('frete')} />
            <CurrencyField label={t('paginas.novoPedido.textos.totalDoPedido')} value={total} disabled tooltip={t('paginas.novoPedido.textos.subtotalDescontoFrete')} />
          </FormSection>
        </>
      )}

      {atual === 'pagamento' && (
        <>
          <FormSection legend={t('paginas.novoPedido.secoes.pagamento')} icon="wallet">
            <ChoiceGroup
              className="kl-col-2"
              label={t('paginas.novoPedido.textos.formaDePagamento')}
              options={[
                { value: 'pix', label: t('paginas.novoPedido.textos.pix') },
                { value: 'boleto', label: t('paginas.novoPedido.textos.boleto') },
                { value: 'credito', label: t('paginas.novoPedido.textos.cartao') },
                { value: 'prazo', label: t('paginas.novoPedido.textos.aPrazo') },
              ]}
              value={f.pagamento}
              onChange={mudar('pagamento')}
            />
            <SelectField
              label={t('paginas.novoPedido.textos.parcelas')}
              disabled={f.pagamento !== 'credito' && f.pagamento !== 'prazo'}
              options={[1, 2, 3, 4, 6, 10, 12].map((n) => ({ value: String(n), label: n === 1 ? t('paginas.novoPedido.textos.aVista') : t('paginas.novoPedido.textos.nDeValor', { n, valor: BRL.format(total / n) }) }))}
              value={f.parcelas}
              onChange={mudar('parcelas')}
            />
            <DateField label={t('paginas.novoPedido.textos.vencimento')} value={f.vencimento} onChange={mudar('vencimento')} />
            <CheckboxField className="kl-col-full" appearance="switch" label={t('paginas.novoPedido.textos.pagamentoJaConfirmado')} value={f.pago} onChange={mudar('pago')} tooltip={t('paginas.novoPedido.textos.liberaOPedidoPara')} />
          </FormSection>

          <FormSection legend={t('paginas.novoPedido.secoes.prazos')} icon="truck">
            <DateField label={t('paginas.novoPedido.textos.dataDoPedido')} value={f.dataPedido} onChange={mudar('dataPedido')} />
            <DateField label={t('paginas.novoPedido.textos.previsaoDeEntrega')} required value={f.entrega} onChange={mudar('entrega')} error={erro('entrega')} />
            <TimeField label={t('paginas.novoPedido.textos.horarioDeEntrega')} value={f.horario} onChange={mudar('horario')} />
            <SelectField
              label={t('paginas.novoPedido.textos.transportadora')}
              placeholder={t('paginas.novoPedido.textos.selecione')}
              options={[
                { value: 'propria', label: t('paginas.novoPedido.textos.entregaPropria') },
                { value: 'correios', label: t('paginas.novoPedido.textos.correios') },
                { value: 'rapida', label: t('paginas.novoPedido.textos.rapidaLog') },
                { value: 'retirada', label: t('paginas.novoPedido.textos.retiradaNaLoja') },
              ]}
              value={f.transportadora}
              onChange={mudar('transportadora')}
            />
            <TextareaField className="kl-col-full" label={t('paginas.novoPedido.textos.observacoes')} maxLength={300} value={f.observacoes} onChange={mudar('observacoes')} />
          </FormSection>
        </>
      )}
    </Form>
  );
}
