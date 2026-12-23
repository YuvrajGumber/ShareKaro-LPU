from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.verification import Verification
from app.models.user import User
from app.schemas.verification import VerificationCreate, VerificationUpdate, VerificationOut
from app.api.deps import get_current_active_user, get_current_verified_user, get_admin_user

router = APIRouter()


@router.post("/", response_model=VerificationOut, status_code=status.HTTP_201_CREATED)
def submit_verification(
    ver_in: VerificationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    existing = db.query(Verification).filter(Verification.user_id == current_user.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Verification already submitted")
    if not current_user.student_id or not current_user.email.lower().endswith(("@lpu.in", "@lpu.edu.in")):
        raise HTTPException(status_code=400, detail="Use your LPU email address and registration number to verify.")

    # Local-development verification. Replace with LPU SSO or email OTP in production.
    db_ver = Verification(
        **ver_in.model_dump(exclude={"status", "admin_notes"}),
        user_id=current_user.id,
        status="approved",
    )
    current_user.is_verified = True
    db.add(db_ver)
    db.commit()
    db.refresh(db_ver)
    return db_ver


@router.get("/me", response_model=VerificationOut)
def get_my_verification(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    ver = db.query(Verification).filter(Verification.user_id == current_user.id).first()
    if not ver:
        raise HTTPException(status_code=404, detail="No verification submitted")
    return ver


@router.get("/", response_model=List[VerificationOut])
def list_verifications(
    status: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    query = db.query(Verification)
    if status:
        query = query.filter(Verification.status == status)
    return query.all()


@router.put("/{verification_id}", response_model=VerificationOut)
def review_verification(
    verification_id: int,
    ver_in: VerificationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    from datetime import datetime, timezone
    ver = db.query(Verification).filter(Verification.id == verification_id).first()
    if not ver:
        raise HTTPException(status_code=404, detail="Verification not found")
    ver.status = ver_in.status
    ver.admin_notes = ver_in.admin_notes
    ver.reviewed_by = current_user.id
    ver.reviewed_at = datetime.now(timezone.utc)

    # Update user verification status
    user = db.query(User).filter(User.id == ver.user_id).first()
    if user:
        user.is_verified = (ver_in.status == "approved")

    db.commit()
    db.refresh(ver)
    return ver
