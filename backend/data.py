from datetime import date
from typing import List, TypedDict

from .models import Ticket


class SeasonConfig(TypedDict):
    name: str
    start: tuple[int, int]  # (month, day)
    end: tuple[int, int]  # (month, day)
    percentage: float


TICKETS: List[Ticket] = [
    Ticket(plu="ATT_STD", name="EEG Standard ATT Ticket", base_price=50.0, category="Adult"),
    Ticket(plu="ATT_CHD", name="EEG Child ATT Ticket", base_price=30.0, category="Child"),
    Ticket(plu="EEG_PREM", name="EEG Premium Experience", base_price=80.0, category="Adult"),
]


SEASONS: List[SeasonConfig] = [
    {
        "name": "High season (end of December)",
        "start": (12, 20),
        "end": (1, 5),
        "percentage": 0.20,
    },
    {
        "name": "Low season (July)",
        "start": (7, 1),
        "end": (7, 31),
        "percentage": -0.10,
    },
]


MAX_INCREASE_PERCENTAGE: float = 0.40
MAX_DECREASE_PERCENTAGE: float = -0.20


def is_date_in_range(d: date, start: tuple[int, int], end: tuple[int, int]) -> bool:
    """
    Support ranges that may wrap the year boundary (e.g. Dec 20 – Jan 5).
    """
    month_day = (d.month, d.day)
    if start <= end:
        return start <= month_day <= end
    # wrap around year end
    return month_day >= start or month_day <= end


def get_ticket_by_plu(plu: str) -> Ticket | None:
    return next((t for t in TICKETS if t.plu == plu), None)
