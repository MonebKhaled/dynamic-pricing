from fastapi import APIRouter, HTTPException

from ..data import TICKETS, get_ticket_by_plu
from ..models import Ticket

router = APIRouter()


@router.get("/", response_model=list[Ticket])
async def list_plus() -> list[Ticket]:
    return TICKETS


@router.get("/{plu}", response_model=Ticket)
async def get_plu(plu: str) -> Ticket:
    ticket = get_ticket_by_plu(plu)
    if not ticket:
        raise HTTPException(status_code=404, detail="PLU not found")
    return ticket

