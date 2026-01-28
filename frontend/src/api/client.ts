import type { PricingResponse, Ticket, TimeSlot } from './types';

const API_BASE_URL = 'http://localhost:8000';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchTickets(): Promise<Ticket[]> {
  const res = await fetch(`${API_BASE_URL}/plu/`);
  return handleResponse<Ticket[]>(res);
}

export interface QuoteParams {
  plu: string;
  date: string; // YYYY-MM-DD
  time_slot: TimeSlot;
}

export async function fetchQuote(params: QuoteParams): Promise<PricingResponse> {
  const res = await fetch(`${API_BASE_URL}/pricing/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  return handleResponse<PricingResponse>(res);
}

export interface CalendarParams {
  plu: string;
  start_date: string; // YYYY-MM-DD
  days?: number;
  time_slot?: TimeSlot;
}

export async function fetchCalendar(params: CalendarParams): Promise<PricingResponse[]> {
  const url = new URL(`${API_BASE_URL}/pricing/calendar`);
  url.searchParams.set('plu', params.plu);
  url.searchParams.set('start_date', params.start_date);
  url.searchParams.set('days', String(params.days ?? 7));
  if (params.time_slot) {
    url.searchParams.set('time_slot', params.time_slot);
  }

  const res = await fetch(url.toString());
  return handleResponse<PricingResponse[]>(res);
}

