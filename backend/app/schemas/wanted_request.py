from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class WantedRequestBase(BaseModel):
    title: str
    description: str
    category_id: int
    max_budget: Optional[float] = Field(default=None, ge=0)
    required_duration: Optional[str] = None


class WantedRequestCreate(WantedRequestBase):
    pass


class WantedRequestUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    max_budget: Optional[float] = Field(default=None, ge=0)
    required_duration: Optional[str] = None
    is_active: Optional[bool] = None


class WantedRequestOut(WantedRequestBase):
    id: int
    requester_id: int
    requester_name: str = ""
    category_name: str = ""
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}