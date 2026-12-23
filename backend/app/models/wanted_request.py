from sqlalchemy import Column, String, Text, Integer, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class WantedRequest(BaseModel):
    __tablename__ = "wanted_requests"

    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    requester_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    max_budget = Column(Float, nullable=True)
    required_duration = Column(String(100), nullable=True)  # e.g., "1 week", "2 weeks"
    is_active = Column(Boolean, default=True, nullable=False)

    category = relationship("Category", back_populates="wanted_requests")
    requester = relationship("User", back_populates="wanted_requests")