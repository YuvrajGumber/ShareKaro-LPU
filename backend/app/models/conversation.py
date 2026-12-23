from sqlalchemy import Column, Integer, ForeignKey, String
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Conversation(BaseModel):
    __tablename__ = "conversations"

    participant1_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    participant2_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=True)
    listing_title = Column(String(255), nullable=True)

    participant1 = relationship("User", foreign_keys=[participant1_id], back_populates="sent_conversations")
    participant2 = relationship("User", foreign_keys=[participant2_id], back_populates="received_conversations")
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
    listing = relationship("Listing", foreign_keys=[listing_id])