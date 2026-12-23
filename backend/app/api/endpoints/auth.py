from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserOut, Token
from app.schemas.token import TokenData
from app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token
from app.api.deps import get_current_active_user

router = APIRouter()


@router.post("/register", response_model=UserOut)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Normalize email and allow any valid personal or university email
    email = user_in.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address.",
        )

    # Student ID is optional; validate only if provided
    student_id = user_in.student_id.strip() if user_in.student_id and user_in.student_id.strip() else None

    # Check if email exists
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Check if student_id exists
    if student_id:
        existing_id = db.query(User).filter(User.student_id == student_id).first()
        if existing_id:
            raise HTTPException(status_code=400, detail="Student ID already registered")

    hashed_password = get_password_hash(user_in.password)
    db_user = User(
        email=email,
        password_hash=hashed_password,
        full_name=user_in.full_name,
        phone=user_in.phone,
        department=user_in.department,
        course=user_in.course,
        hostel_block=user_in.hostel_block,
        student_id=student_id,
        role="student",
        is_active=True,
        is_verified=False,
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.post("/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    email = user_in.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is inactive")

    access_token = create_access_token(
        data={"sub": str(user.id)}, expires_delta=timedelta(minutes=30)
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserOut)
def read_me(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.post("/logout")
def logout():
    return {"message": "Logged out successfully"}