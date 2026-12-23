from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.user import User
from app.models.listing import Listing
from app.models.transaction import Transaction
from app.models.report import Report
from app.models.verification import Verification
from app.models.category import Category
from app.schemas.user import UserOut
from app.api.deps import get_admin_user

router = APIRouter()


@router.get("/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == "student").count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_listings = db.query(Listing).count()
    active_listings = db.query(Listing).filter(Listing.is_active == True).count()
    total_transactions = db.query(Transaction).count()
    pending_verifications = db.query(Verification).filter(Verification.status == "pending").count()
    open_reports = db.query(Report).filter(Report.status == "open").count()
    return {
        "total_users": total_users,
        "total_students": total_students,
        "total_admins": total_admins,
        "total_listings": total_listings,
        "active_listings": active_listings,
        "total_transactions": total_transactions,
        "pending_verifications": pending_verifications,
        "open_reports": open_reports,
    }


@router.get("/users", response_model=List[UserOut])
def admin_list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    return db.query(User).all()


@router.get("/listings", response_model=List)
def admin_list_all_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    return db.query(Listing).all()


@router.get("/transactions", response_model=List)
def admin_list_all_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    return db.query(Transaction).all()