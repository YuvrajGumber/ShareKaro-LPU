from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class NotificationBase(BaseModel):
    title: str
    content: str
    type: str
    is_read: Optional[bool] = False


class NotificationCreate(NotificationBase):
    user_id: int


class NotificationOut(NotificationBase):
    id: int
    user_id: int
    created_at: datetime

    model_config = {"from_attributes": True}