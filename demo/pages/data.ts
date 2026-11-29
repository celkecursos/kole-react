import type { Severity } from '../../src';

/* ---------------- orders ---------------- */

export type OrderStatus = 'Aguardando pagamento' | 'Pago' | 'Enviado' | 'Entregue' | 'Cancelado';

export interface Order {
  id: number;
  /** Displayed number (e.g. PED-2026-0001). */
  number: string;
  customer: string;
  uf: string;
  items: number;
  total: number;
  payment: string;
  /** Expected delivery, ISO `yyyy-mm-dd`. */
  delivery: string;
  status: OrderStatus;
}

const CUSTOMERS = [
  'Mercado Bom Preço',
  'Padaria Pão Dourado',
  'Farmácia Vida Plena',
  'Construtora Alicerce',
  'Loja Casa & Cia',
  'Restaurante Sabor Caseiro',
  'Auto Peças Rota Sul',
  'Papelaria Ponto Final',
  'Clínica Bem-Estar',
  'Distribuidora Litoral',
];
const PAYMENTS = ['Pix', 'Boleto', 'Cartão de crédito', 'Cartão de débito', 'Transferência'];
const UFS = ['PR', 'SP', 'RJ', 'MG', 'SC', 'GO', 'DF', 'BA'];
const STATUSES: OrderStatus[] = ['Aguardando pagamento', 'Pago', 'Enviado', 'Entregue', 'Cancelado'];

export const ORDERS: Order[] = Array.from({ length: 57 }, (_, i) => ({
  id: i + 1,
  number: `PED-2026-${String(i + 1).padStart(4, '0')}`,
  customer: CUSTOMERS[(i * 3) % CUSTOMERS.length],
  uf: UFS[i % UFS.length],
  items: 1 + ((i * 7) % 24),
  total: 89.9 + ((i * 1279.37) % 18000),
  payment: PAYMENTS[(i * 7) % PAYMENTS.length],
  delivery: `2026-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
  status: STATUSES[(i * 3) % STATUSES.length],
}));

export const SEVERITY: Record<OrderStatus, Severity> = {
  'Aguardando pagamento': 'warning',
  Pago: 'info',
  Enviado: 'neutral',
  Entregue: 'success',
  Cancelado: 'danger',
};

export const PAYMENT_OPTIONS = PAYMENTS.map((p) => ({ value: p, label: p }));
export const STATE_OPTIONS = UFS.map((u) => ({ value: u, label: u }));
export const STATUS_OPTIONS = STATUSES.map((s) => ({ value: s, label: s }));
export const CUSTOMER_OPTIONS = CUSTOMERS.map((c) => ({ value: c, label: c }));

/* ---------------- tabelas auxiliares ---------------- */

export interface Category {
  id: number;
  name: string;
  code: string;
  description: string;
  products: number;
  active: boolean;
}

export const CATEGORIES_TABLE: Category[] = (
  [
    ['Alimentos', 'ALI', 'Mercearia, frios e laticínios', 312, true],
    ['Bebidas', 'BEB', 'Sucos, refrigerantes e águas', 148, true],
    ['Limpeza', 'LIM', 'Produtos de limpeza doméstica', 96, true],
    ['Higiene', 'HIG', 'Higiene pessoal e cosméticos', 121, true],
    ['Papelaria', 'PAP', 'Material de escritório e escolar', 87, true],
    ['Eletrônicos', 'ELE', 'Acessórios e pequenos eletrônicos', 54, true],
    ['Utilidades', 'UTI', 'Utensílios para casa e cozinha', 73, true],
    ['Ferramentas', 'FER', 'Ferramentas manuais e elétricas', 41, false],
    ['Pet', 'PET', 'Rações e acessórios para animais', 38, true],
    ['Jardinagem', 'JAR', 'Sementes, vasos e adubos', 19, false],
    ['Brinquedos', 'BRI', 'Brinquedos e jogos', 27, true],
    ['Embalagens', 'EMB', 'Caixas, sacolas e fitas', 64, true],
  ] as const
).map(([name, code, description, products, active], i) => ({ id: i + 1, name, code, description, products, active }));

export interface PaymentMethod {
  id: number;
  name: string;
  type: 'À vista' | 'A prazo';
  /** Fee charged by the processor, in %. */
  fee: number;
  /** Days for the money to land in the account. */
  due: number;
}

export const PAYMENTS_TABLE: PaymentMethod[] = (
  [
    ['Pix', 'À vista', 0, 0],
    ['Dinheiro', 'À vista', 0, 0],
    ['Cartão de débito', 'À vista', 1.39, 1],
    ['Cartão de crédito à vista', 'À vista', 2.99, 30],
    ['Cartão de crédito parcelado', 'A prazo', 4.59, 30],
    ['Boleto bancário', 'À vista', 1.5, 2],
    ['Boleto a prazo (30 dias)', 'A prazo', 1.5, 30],
    ['Transferência (TED)', 'À vista', 0, 1],
    ['Vale-alimentação', 'À vista', 3.5, 30],
    ['Crediário próprio', 'A prazo', 0, 60],
  ] as const
).map(([name, type, fee, due], i) => ({ id: i + 1, name, type, fee, due }));

export interface State {
  id: number;
  abbr: string;
  name: string;
  region: string;
  capital: string;
}

export const STATES_TABLE: State[] = (
  [
    ['AC', 'Acre', 'Norte', 'Rio Branco'],
    ['AL', 'Alagoas', 'Nordeste', 'Maceió'],
    ['AM', 'Amazonas', 'Norte', 'Manaus'],
    ['BA', 'Bahia', 'Nordeste', 'Salvador'],
    ['CE', 'Ceará', 'Nordeste', 'Fortaleza'],
    ['DF', 'Distrito Federal', 'Centro-Oeste', 'Brasília'],
    ['ES', 'Espírito Santo', 'Sudeste', 'Vitória'],
    ['GO', 'Goiás', 'Centro-Oeste', 'Goiânia'],
    ['MA', 'Maranhão', 'Nordeste', 'São Luís'],
    ['MG', 'Minas Gerais', 'Sudeste', 'Belo Horizonte'],
    ['PA', 'Pará', 'Norte', 'Belém'],
    ['PR', 'Paraná', 'Sul', 'Curitiba'],
    ['RJ', 'Rio de Janeiro', 'Sudeste', 'Rio de Janeiro'],
    ['RS', 'Rio Grande do Sul', 'Sul', 'Porto Alegre'],
    ['SC', 'Santa Catarina', 'Sul', 'Florianópolis'],
    ['SP', 'São Paulo', 'Sudeste', 'São Paulo'],
  ] as const
).map(([abbr, name, region, capital], i) => ({ id: i + 1, abbr, name, region, capital }));

export interface City {
  id: number;
  name: string;
  uf: string;
  population: number;
  capital: boolean;
}

export const CITIES_TABLE: City[] = (
  [
    ['Maringá', 'PR', 409657, false],
    ['Ponta Grossa', 'PR', 358371, false],
    ['Cascavel', 'PR', 348051, false],
    ['Foz do Iguaçu', 'PR', 285415, false],
    ['São Paulo', 'SP', 11451999, true],
    ['Campinas', 'SP', 1139047, false],
    ['Rio de Janeiro', 'RJ', 6211223, true],
    ['Niterói', 'RJ', 481758, false],
    ['Belo Horizonte', 'MG', 2315560, true],
    ['Uberlândia', 'MG', 713224, false],
    ['Curitiba', 'PR', 1773718, true],
    ['Londrina', 'PR', 555937, false],
    ['Goiânia', 'GO', 1437366, true],
    ['Brasília', 'DF', 2817381, true],
    ['Salvador', 'BA', 2417678, true],
  ] as const
).map(([name, uf, population, capital], i) => ({ id: i + 1, name, uf, population, capital }));
