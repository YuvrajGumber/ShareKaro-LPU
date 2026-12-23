from sqlalchemy import Column, String, Text, Integer, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Transaction(BaseModel):
    __tablename__ = "transactions"

    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=False)
    borrower_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(50), default="requested", nullable=False)  # requested, negotiating, agreed, handed_over, received, returned, completed, cancelled, disputed
    agreed_price = Column(Float, default=0.0, nullable=False)
    security_deposit = Column(Float, default=0.0, nullable=False)
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)
    handover_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    receipt_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    return_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    owner_return_confirmed_at = Column(DateTime(timezone=True), nullable=True)
    is_overdue = Column(Boolean, default=False, nullable=False)

    listing = relationship("Listing", back_populates="transactions")
    borrower = relationship("User", foreign_keys=[borrower_id], back_populates="transactions_as_borrower")
    owner = relationship("User", foreign_keys=[owner_id], back_populates="transactions_as_owner")
    reviews = relationship("Review", back_populates="transaction")
    messages = relationship("Message", back_populates="transaction")