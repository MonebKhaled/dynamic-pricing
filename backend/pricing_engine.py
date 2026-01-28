from datetime import date, timedelta
from typing import List

from .data import (
    MAX_DECREASE_PERCENTAGE,
    MAX_INCREASE_PERCENTAGE,
    SEASONS,
    get_ticket_by_plu,
    is_date_in_range,
)
from .models import Adjustment, PricingRequest, PricingResponse, TimeSlot


def _season_adjustments(d: date) -> List[Adjustment]:
    adjustments: List[Adjustment] = []
    for season in SEASONS:
        if is_date_in_range(d, season["start"], season["end"]):
            pct = season["percentage"]
            adjustments.append(
                Adjustment(
                    reason=season["name"],
                    delta=0.0,  # filled later once base price is known
                    percentage=pct,
                )
            )
    return adjustments


def _day_of_week_adjustment(d: date) -> Adjustment | None:
    # Monday=0 ... Sunday=6
    weekday = d.weekday()
    if weekday >= 5:
        return Adjustment(reason="Weekend uplift", delta=0.0, percentage=0.10)
    return None


def _time_slot_adjustment(time_slot: TimeSlot) -> Adjustment | None:
    if time_slot == TimeSlot.MORNING:
        return Adjustment(reason="Morning baseline", delta=0.0, percentage=0.0)
    if time_slot == TimeSlot.AFTERNOON:
        return Adjustment(reason="Afternoon demand", delta=0.0, percentage=0.05)
    if time_slot == TimeSlot.EVENING:
        return Adjustment(reason="Evening peak", delta=0.0, percentage=0.10)
    return None


def calculate_dynamic_price(request: PricingRequest) -> PricingResponse:
    ticket = get_ticket_by_plu(request.plu)
    if not ticket:
        raise ValueError(f"Unknown PLU: {request.plu}")

    base = ticket.base_price
    adjustments: List[Adjustment] = []

    # Seasonality
    adjustments.extend(_season_adjustments(request.date))

    # Day of week
    dow_adj = _day_of_week_adjustment(request.date)
    if dow_adj:
        adjustments.append(dow_adj)

    # Time of day
    ts_adj = _time_slot_adjustment(request.time_slot)
    if ts_adj:
        adjustments.append(ts_adj)

    total_pct = sum(adj.percentage for adj in adjustments)
    # Clamp overall percentage
    if total_pct > MAX_INCREASE_PERCENTAGE:
        total_pct = MAX_INCREASE_PERCENTAGE
    elif total_pct < MAX_DECREASE_PERCENTAGE:
        total_pct = MAX_DECREASE_PERCENTAGE

    # Re-scale individual adjustments to match clamped total
    raw_total_pct = sum(adj.percentage for adj in adjustments)
    scale = total_pct / raw_total_pct if raw_total_pct not in (0.0, total_pct) and raw_total_pct != 0 else 1.0

    for adj in adjustments:
        adj.percentage *= scale
        adj.delta = round(base * adj.percentage, 2)

    suggested = base * (1 + total_pct)
    # Round to nearest whole unit for demo clarity
    suggested = round(suggested)

    total_delta = suggested - base

    return PricingResponse(
        plu=ticket.plu,
        date=request.date,
        time_slot=request.time_slot,
        base_price=base,
        suggested_price=suggested,
        total_delta=total_delta,
        total_percentage=round(total_pct * 100, 1),
        adjustments=adjustments,
    )


def generate_calendar(
    plu: str,
    start_date: date,
    days: int,
    time_slot: TimeSlot | None = None,
) -> List[PricingResponse]:
    """
    Generate pricing responses over a consecutive range of days.
    If time_slot is None, we default to AFTERNOON to keep the demo simple.
    """
    slot = time_slot or TimeSlot.AFTERNOON
    out: List[PricingResponse] = []
    for offset in range(days):
        d = start_date + timedelta(days=offset)
        req = PricingRequest(plu=plu, date=d, time_slot=slot)
        out.append(calculate_dynamic_price(req))
    return out

