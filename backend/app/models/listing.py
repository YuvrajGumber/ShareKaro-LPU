from sqlalchemy import Column, String, Text, Integer, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Listing(BaseModel):
    __tablename__ = "listings"

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    price = Column(Float, default=0.0, nullable=False)  # 0 = free borrowing
    security_deposit = Column(Float, default=0.0, nullable=False)
    condition = Column(String(50), default="good", nullable=False)
    hostel_block = Column(String(100), nullable=True)
    is_available = Column(Boolean, default=True, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    category = relationship("Category", back_populates="listings")
    owner = relationship("User", back_populates="listings")
    images = relationship("ListingImage", back_populates="listing", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="listing")