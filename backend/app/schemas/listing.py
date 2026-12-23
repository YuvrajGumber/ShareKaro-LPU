from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class ListingBase(BaseModel):
    title: str
    description: str
    category_id: int
    price: float = Field(default=0.0, ge=0)
    security_deposit: float = Field(default=0.0, ge=0)
    condition: str = "good"
    hostel_block: Optional[str] = None


class ListingCreate(ListingBase):
    pass


class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    price: Optional[float] = Field(default=None, ge=0)
    security_deposit: Optional[float] = Field(default=None, ge=0)
    condition: Optional[str] = None
    hostel_block: Optional[str] = None
    is_available: Optional[bool] = None
    is_active: Optional[bool] = None


class ListingImageBase(BaseModel):
    image_url: str
    is_primary: bool = False


class ListingImageOut(ListingImageBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ListingOut(ListingBase):
    id: int
    owner_id: int
    owner_name: str = ""
    owner_rating: float = 0.0
    primary_image: Optional[str] = None
    is_available: bool
    is_active: bool
    images: List[ListingImageOut] = []
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ListingListOut(BaseModel):
    id: int
    title: str
    description: str
    category_id: int
    price: float
    security_deposit: float
    condition: str
    hostel_block: Optional[str] = None
    is_available: bool
    owner_id: int
    owner_name: str
    primary_image: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}