from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from sqlalchemy import func

from app.database import get_db
from app.models.review import Review
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.review import ReviewCreate, ReviewOut
from app.api.deps import get_current_active_user, get_current_verified_user

router = APIRouter()


@router.post("/", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    review_in: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_verified_user),
):
    # Verify transaction exists and is completed
    tx = db.query(Transaction).filter(Transaction.id == review_in.transaction_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.status != "completed":
        raise HTTPException(status_code=400, detail="Can only review completed transactions")
    if current_user.id not in [tx.borrower_id, tx.owner_id]:
        raise HTTPException(status_code=403, detail="Not a participant in this transaction")

    # Prevent duplicate review
    existing = db.query(Review).filter(
        Review.transaction_id == review_in.transaction_id,
        Review.reviewer_id == current_user.id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this transaction")

    # Determine reviewee
    reviewee_id = tx.owner_id if current_user.id == tx.borrower_id else tx.borrower_id

    db_review = Review(
        transaction_id=review_in.transaction_id,
        reviewer_id=current_user.id,
        reviewee_id=reviewee_id,
        rating=review_in.rating,
        comment=review_in.comment,
    )
    db.add(db_review)

    # Update reviewee average rating
    reviewee = db.query(User).filter(User.id == reviewee_id).first()
    reviews = db.query(Review).filter(Review.reviewee_id == reviewee_id).all()
    all_ratings = [r.rating for r in reviews] + [review_in.rating]
    reviewee.average_rating = sum(all_ratings) / len(all_ratings)
    reviewee.completed_transactions = (reviewee.completed_transactions or 0) + 1

    db.commit()
    db.refresh(db_review)
    return db_review


@router.get("/user/{user_id}", response_model=List[ReviewOut])
def get_reviews_for_user(
    user_id: int,
    db: Session = Depends(get_db),
):
    return db.query(Review).filter(Review.reviewee_id == user_id).all()