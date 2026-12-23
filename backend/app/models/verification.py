from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Verification(BaseModel):
    __tablename__ = "verifications"

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    student_id_document_url = Column(String(500), nullable=True)
    status = Column(String(50), default="pending", nullable=False)  # pending, approved, rejected
    admin_notes = Column(Text, nullable=True)
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="verification", foreign_keys="Verification.user_id")

    from sqlalchemy.sql import func