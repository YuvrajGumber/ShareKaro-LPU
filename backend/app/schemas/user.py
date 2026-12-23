from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    email: str
    full_name: str
    phone: Optional[str] = None
    department: Optional[str] = None
    course: Optional[str] = None
    hostel_block: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    student_id: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    course: Optional[str] = None
    hostel_block: Optional[str] = None


class UserOut(UserBase):
    id: int
    role: str
    is_active: bool
    is_verified: bool
    student_id: Optional[str] = None
    profile_photo: Optional[str] = None
    average_rating: float
    completed_transactions: int
    active_listings: int
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: Optional[int] = None