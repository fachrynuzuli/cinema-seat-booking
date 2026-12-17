export const TICKET_PRICE = 45_000;

export function calculateTicketTotal(seatCount: number): number {
  return seatCount * TICKET_PRICE;
}