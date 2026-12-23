from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageBase(BaseModel):
    content: str
    transaction_id: Optional[int] = None


class MessageCreate(MessageBase):
    pass  # conversation_id comes from the URL path


class MessageUpdate(BaseModel):
    content: str


class MessageOut(MessageBase):
    id: int
    conversation_id: int
    sender_id: int
    attachment_url: Optional[str] = None
    attachment_type: Optional[str] = None
    attachment_name: Optional[str] = None
    is_edited: bool = False
    is_read: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class ParticipantInfo(BaseModel):
    id: int
    full_name: str
    average_rating: float
    is_verified: bool

    model_config = {"from_attributes": True}


class ConversationBase(BaseModel):
    participant1_id: int
    participant2_id: int


class ConversationOut(ConversationBase):
    id: int
    created_at: datetime
    updated_at: datetime
    participant1: Optional[ParticipantInfo] = None
    participant2: Optional[ParticipantInfo] = None
    listing_id: Optional[int] = None
    listing_title: Optional[str] = None
    last_message: Optional[str] = None

    model_config = {"from_attributes": True}