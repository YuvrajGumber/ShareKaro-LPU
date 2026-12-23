from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.wanted_request import WantedRequest
from app.models.category import Category
from app.models.user import User
from app.schemas.wanted_request import WantedRequestCreate, WantedRequestUpdate, WantedRequestOut
from app.api.deps import get_current_active_user

router = APIRouter()


def _enrich_request(db: Session, req: WantedRequest) -> WantedRequestOut:
    requester = db.query(User).filter(User.id == req.requester_id).first()
    category = db.query(Category).filter(Category.id == req.category_id).first()
    out = WantedRequestOut.model_validate(req)
    out.requester_name = requester.full_name if requester else "Student"
    out.category_name = category.name if category else "General"
    return out


@router.post("/", response_model=WantedRequestOut, status_code=status.HTTP_201_CREATED)
def create_wanted_request(
    request_in: WantedRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    category = db.query(Category).filter(Category.id == request_in.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    db_req = WantedRequest(**request_in.model_dump(), requester_id=current_user.id)
    db.add(db_req)
    db.commit()
    db.refresh(db_req)
    return _enrich_request(db, db_req)


@router.get("/", response_model=List[WantedRequestOut])
def list_wanted_requests(
    skip: int = 0,
    limit: int = 50,
    category_id: int = None,
    db: Session = Depends(get_db),
):
    query = db.query(WantedRequest).filter(WantedRequest.is_active == True)
    if category_id:
        query = query.filter(WantedRequest.category_id == category_id)
    reqs = query.order_by(WantedRequest.created_at.desc()).offset(skip).limit(limit).all()
    return [_enrich_request(db, r) for r in reqs]


@router.get("/{request_id}", response_model=WantedRequestOut)
def get_wanted_request(
    request_id: int,
    db: Session = Depends(get_db),
):
    req = db.query(WantedRequest).filter(WantedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Wanted request not found")
    return _enrich_request(db, req)


@router.put("/{request_id}", response_model=WantedRequestOut)
def update_wanted_request(
    request_id: int,
    request_in: WantedRequestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    req = db.query(WantedRequest).filter(WantedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Wanted request not found")
    if req.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    for field, value in request_in.model_dump(exclude_unset=True).items():
        setattr(req, field, value)
    db.commit()
    db.refresh(req)
    return req


@router.delete("/{request_id}")
def delete_wanted_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    req = db.query(WantedRequest).filter(WantedRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Wanted request not found")
    if req.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    db.delete(req)
    db.commit()
    return {"message": "Wanted request deleted"}
