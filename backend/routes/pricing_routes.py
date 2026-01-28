from datetime import date
from typing import List

from fastapi import APIRouter, HTTPException, Query

from ..models import PricingRequest, PricingResponse, TimeSlot
from ..pricing_engine import calculate_dynamic_price, generate_calendar

router = APIRouter()


@router.post("/quote", response_model=PricingResponse)
async def get_quote(request: PricingRequest) -> PricingResponse:
    try:
        return calculate_dynamic_price(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/calendar", response_model=List[PricingResponse])
async def get_calendar(
    plu: str,
    start_date: date,
    days: int = Query(7, ge=1, le=60),
    time_slot: TimeSlot | None = None,
) -> List[PricingResponse]:
    try:
        return generate_calendar(plu=plu, start_date=start_date, days=days, time_slot=time_slot)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

