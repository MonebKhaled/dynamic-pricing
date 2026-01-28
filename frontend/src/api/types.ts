export type TimeSlot = 'MORNING' | 'AFTERNOON' | 'EVENING';

export interface Ticket {
  plu: string;
  name: string;
  base_price: number;
  category?: string | null;
}

export interface Adjustment {
  reason: string;
  delta: number;
  percentage: number;
}

export interface PricingResponse {
  plu: string;
  date: string;
  time_slot: TimeSlot;
  base_price: number;
  suggested_price: number;
  total_delta: number;
  total_percentage: number;
  adjustments: Adjustment[];
}

