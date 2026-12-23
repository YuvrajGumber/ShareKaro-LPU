from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class VerificationBase(BaseModel):
    student_id_document_url: Optional[str] = None
    status: Optional[str] = None
    admin_notes: Optional[str] = None


class VerificationCreate(VerificationBase):
    pass


class VerificationUpdate(BaseModel):
    status: str
    admin_notes: Optional[str] = None


class VerificationOut(VerificationBase):
    id: int
    user_id: int
    reviewed_by: Optional[int] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}