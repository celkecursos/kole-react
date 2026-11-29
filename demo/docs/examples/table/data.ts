// Sample data for the documentation's tables and lists.
export interface Order {
  id: number;
  number: string;
  customer: string;
  total: number;
  status: 'Pago' | 'Em aberto' | 'Cancelado';
}

const CUSTOMERS = ['Mercado Bom Preço', 'Padaria Pão Quente', 'Mercearia do Bairro', 'Supermercado Central', 'Empório Sabor'];
const STATUSES: Order['status'][] = ['Pago', 'Em aberto', 'Pago', 'Cancelado', 'Pago'];

export const ORDERS: Order[] = Array.from({ length: 23 }, (_, i) => ({
  id: i + 1,
  number: `PED-2026-${String(i + 1).padStart(4, '0')}`,
  customer: CUSTOMERS[i % CUSTOMERS.length],
  total: Math.round((120 + ((i * 37) % 90) * 21.5) * 100) / 100,
  status: STATUSES[(i * 3) % STATUSES.length],
}));
