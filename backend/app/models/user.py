from sqlalchemy import Column, String, Boolean, Integer, Float, Text
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class User(BaseModel):
    __tablename__ = "users"

    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)  # student, admin
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)  # LPU verification
    phone = Column(String(20), nullable=True)
    student_id = Column(String(50), nullable=True, index=True)
    department = Column(String(100), nullable=True)
    course = Column(String(100), nullable=True)
    hostel_block = Column(String(100), nullable=True)
    profile_photo = Column(String(500), nullable=True)
    average_rating = Column(Float, default=0.0, nullable=False)
    completed_transactions = Column(Integer, default=0, nullable=False)
    active_listings = Column(Integer, default=0, nullable=False)

    # Relationships
    listings = relationship("Listing", back_populates="owner")
    wanted_requests = relationship("WantedRequest", back_populates="requester")
    transactions_as_borrower = relationship("Transaction", foreign_keys="Transaction.borrower_id", back_populates="borrower")
    transactions_as_owner = relationship("Transaction", foreign_keys="Transaction.owner_id", back_populates="owner")
    messages = relationship("Message", back_populates="sender")
    notifications = relationship("Notification", back_populates="user")
    reviews_given = relationship("Review", foreign_keys="Review.reviewer_id", back_populates="reviewer")
    reviews_received = relationship("Review", foreign_keys="Review.reviewee_id", back_populates="reviewee")
    sent_conversations = relationship("Conversation", foreign_keys="Conversation.participant1_id", back_populates="participant1")
    received_conversations = relationship("Conversation", foreign_keys="Conversation.participant2_id", back_populates="participant2")
    reports = relationship("Report", foreign_keys="Report.reporter_id", back_populates="reporter")
    verification = relationship("Verification", back_populates="user", uselist=False, foreign_keys="Verification.user_id")