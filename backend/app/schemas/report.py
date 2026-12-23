from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ReportBase(BaseModel):
    reported_user_id: Optional[int] = None
    listing_id: Optional[int] = None
    transaction_id: Optional[int] = None
    reason: str
    description: Optional[str] = None


class ReportCreate(ReportBase):
    pass


class ReportOut(ReportBase):
    id: int
    reporter_id: int
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}