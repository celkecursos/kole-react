import type { CalendarEvent } from '../../../../src';

/** Events around today (the visual test freezes the clock, so they always come out the same). */
export function eventosExemplo(): CalendarEvent[] {
  const h = new Date();
  const em = (dias: number, hora = 0, min = 0) => new Date(h.getFullYear(), h.getMonth(), h.getDate() + dias, hora, min);
  return [
    { id: 1, title: 'Reunião de vendas', start: em(0, 9), end: em(0, 10), color: 'primary', category: 'Reunião' },
    { id: 2, title: 'Visita · Mercado Bom Preço', start: em(0, 9, 30), end: em(0, 11), color: 'chart-4', category: 'Visita' },
    { id: 3, title: 'Entrega · Padaria Pão Dourado', start: em(1, 14), end: em(1, 16), color: 'success', category: 'Entrega' },
    { id: 4, title: 'Promoção de Pix', start: em(-1), end: em(1, 23, 59), allDay: true, color: 'chart-2', category: 'Marketing' },
    { id: 5, title: 'Prazo · boletos', start: em(3), allDay: true, color: 'danger', category: 'Financeiro' },
    { id: 6, title: 'Treinamento da equipe', start: em(-2, 13), end: em(-2, 17), color: 'primary', category: 'Reunião' },
  ];
}
