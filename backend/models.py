from datetime import date
from enum import Enum
from typing import List

from pydantic import BaseModel


class TimeSlot(str, Enum):
    MORNING = "MORNING"
    AFTERNOON = "AFTERNOON"
    EVENING = "EVENING"


class Ticket(BaseModel):
    plu: str
    name: str
    base_price: float
    category: str | None = None


class PricingRequest(BaseModel):
    plu: str
    date: date
    time_slot: TimeSlot


class Adjustment(BaseModel):
    reason: str
    delta: float
    percentage: float


class PricingResponse(BaseModel):
    plu: str
    date: date
    time_slot: TimeSlot
    base_price: float
    suggested_price: float
    total_delta: float
    total_percentage: float
    adjustments: List[Adjustment]
