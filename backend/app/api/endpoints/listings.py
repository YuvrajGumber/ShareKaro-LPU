import os
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.models.listing import Listing
from app.models.listing_image import ListingImage
from app.models.user import User
from app.models.category import Category
from app.schemas.listing import (
    ListingCreate, ListingUpdate, ListingOut, ListingListOut, ListingImageOut
)
from app.api.deps import get_current_active_user, get_admin_user
from app.config import settings

router = APIRouter()

UPLOAD_DIR = settings.local_storage_path


def _ensure_upload_dir():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


def _enrich_listing(db: Session, listing: Listing) -> ListingOut:
    primary = db.query(ListingImage).filter(
        ListingImage.listing_id == listing.id, ListingImage.is_primary == True
    ).first()
    if not primary:
        primary = db.query(ListingImage).filter(
            ListingImage.listing_id == listing.id
        ).first()
    owner = db.query(User).filter(User.id == listing.owner_id).first()
    out = ListingOut.model_validate(listing)
    out.owner_name = owner.full_name if owner else ""
    out.owner_rating = float(owner.average_rating or 0.0) if owner else 0.0
    out.primary_image = primary.image_url if primary else None
    return out


@router.post("/", response_model=ListingOut, status_code=status.HTTP_201_CREATED)
async def create_listing(
    title: str = Form(...),
    description: str = Form(...),
    category_id: int = Form(...),
    price: float = Form(0.0),
    security_deposit: float = Form(0.0),
    condition: str = Form("good"),
    hostel_block: Optional[str] = Form(None),
    files: List[UploadFile] = File([]),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    _ensure_upload_dir()
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    db_listing = Listing(
        title=title,
        description=description,
        category_id=category_id,
        owner_id=current_user.id,
        price=price,
        security_deposit=security_deposit,
        condition=condition,
        hostel_block=hostel_block,
        is_available=True,
        is_active=True,
    )
    db.add(db_listing)
    db.commit()
    db.refresh(db_listing)

    for idx, file in enumerate(files):
        contents = await file.read()
        filename = f"listing_{db_listing.id}_{idx}_{file.filename}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        with open(file_path, "wb") as f:
            f.write(contents)
        image_url = f"/uploads/{filename}"
        db_image = ListingImage(
            listing_id=db_listing.id,
            image_url=image_url,
            is_primary=(idx == 0),
        )
        db.add(db_image)

    current_user.active_listings = (current_user.active_listings or 0) + 1
    db.commit()
    db.refresh(db_listing)
    return _enrich_listing(db, db_listing)

@router.get("/", response_model=List[ListingListOut])
def list_listings(
    skip: int = 0,
    limit: int = 20,
    category_id: Optional[int] = None,
    owner_id: Optional[int] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    is_available: Optional[bool] = None,
    hostel_block: Optional[str] = None,
    free_only: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Listing).filter(Listing.is_active == True)
    if category_id:
        query = query.filter(Listing.category_id == category_id)
    if owner_id:
        query = query.filter(Listing.owner_id == owner_id)
    if search:
        query = query.filter(Listing.title.ilike(f"%{search}%") | Listing.description.ilike(f"%{search}%"))
    if min_price is not None:
        query = query.filter(Listing.price >= min_price)
    if max_price is not None:
        query = query.filter(Listing.price <= max_price)
    if is_available is not None:
        query = query.filter(Listing.is_available == is_available)
    if hostel_block:
        query = query.filter(Listing.hostel_block == hostel_block)
    if free_only:
        query = query.filter(Listing.price == 0)

    listings = query.order_by(Listing.created_at.desc()).offset(skip).limit(limit).all()
    result = []
    for l in listings:
        primary = db.query(ListingImage).filter(
            ListingImage.listing_id == l.id, ListingImage.is_primary == True
        ).first()
        if not primary:
            primary = db.query(ListingImage).filter(ListingImage.listing_id == l.id).first()
        owner = db.query(User).filter(User.id == l.owner_id).first()
        result.append(ListingListOut(
            id=l.id,
            title=l.title,
            description=l.description,
            category_id=l.category_id,
            price=l.price,
            security_deposit=l.security_deposit,
            condition=l.condition,
            hostel_block=l.hostel_block,
            is_available=l.is_available,
            owner_id=l.owner_id,
            owner_name=owner.full_name if owner else "",
            primary_image=primary.image_url if primary else None,
            created_at=l.created_at,
        ))
    return result


@router.get("/{listing_id}", response_model=ListingOut)
def get_listing(
    listing_id: int,
    db: Session = Depends(get_db),
):
    listing = db.query(Listing).filter(Listing.id == listing_id, Listing.is_active == True).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return _enrich_listing(db, listing)


@router.put("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: int,
    listing_in: ListingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    listing = db.query(Listing).filter(Listing.id == listing_id, Listing.is_active == True).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to edit this listing")
    for field, value in listing_in.model_dump(exclude_unset=True).items():
        setattr(listing, field, value)
    db.commit()
    db.refresh(listing)
    return _enrich_listing(db, listing)


@router.delete("/{listing_id}")
def delete_listing(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    listing = db.query(Listing).filter(Listing.id == listing_id, Listing.is_active == True).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only the owner can delete this listing")

    # Soft delete so existing transactions and messages never break foreign keys
    listing.is_active = False
    listing.is_available = False

    owner = db.query(User).filter(User.id == listing.owner_id).first()
    if owner and (owner.active_listings or 0) > 0:
        owner.active_listings -= 1
    db.commit()
    return {"message": "Listing deleted successfully"}
