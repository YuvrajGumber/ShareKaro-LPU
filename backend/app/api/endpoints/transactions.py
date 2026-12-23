from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone

from app.database import get_db
from app.models.transaction import Transaction
from app.models.listing import Listing
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.notification import Notification
from app.models.user import User
from app.schemas.transaction import TransactionCreate, TransactionUpdate, TransactionOut
from app.api.deps import get_current_active_user, get_current_verified_user, get_admin_user

router = APIRouter()


def _notify(db: Session, user_id: int, title: str, content: str, type_: str):
    db.add(Notification(user_id=user_id, title=title, content=content, type=type_))


@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
def create_transaction(
    tx_in: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_verified_user),
):
    listing = db.query(Listing).filter(Listing.id == tx_in.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot borrow your own listing")
    if not listing.is_available:
        raise HTTPException(status_code=400, detail="Listing is not available")

    agreed_price = tx_in.agreed_price if tx_in.agreed_price is not None else listing.price
    security_deposit = tx_in.security_deposit if tx_in.security_deposit is not None else listing.security_deposit

    db_tx = Transaction(
        listing_id=tx_in.listing_id,
        borrower_id=current_user.id,
        owner_id=listing.owner_id,
        status="requested",
        agreed_price=agreed_price,
        security_deposit=security_deposit,
        start_date=tx_in.start_date,
        end_date=tx_in.end_date,
    )
    db.add(db_tx)
    db.flush()  # get db_tx.id

    # Notify the listing owner about the new request
    action = "borrow" if agreed_price == 0 else "rent"
    _notify(
        db,
        user_id=listing.owner_id,
        title=f"New {action} request on \"{listing.title}\"",
        content=(
            f"{current_user.full_name} has requested to {action} your item \"{listing.title}\". "
            f"Go to Transactions to accept or message them."
        ),
        type_="rental_request",
    )

    # Also open/reuse a conversation and drop an automatic message to the owner
    conv = db.query(Conversation).filter(
        (
            (Conversation.participant1_id == current_user.id)
            & (Conversation.participant2_id == listing.owner_id)
        )
        | (
            (Conversation.participant1_id == listing.owner_id)
            & (Conversation.participant2_id == current_user.id)
        )
    ).first()
    if not conv:
        conv = Conversation(
            participant1_id=current_user.id,
            participant2_id=listing.owner_id,
            listing_id=listing.id,
            listing_title=listing.title,
        )
        db.add(conv)
        db.flush()
    db.add(
        Message(
            conversation_id=conv.id,
            sender_id=current_user.id,
            transaction_id=db_tx.id,
            content=f"Hi! I just sent a request to {action} \"{listing.title}\". Let's coordinate pickup!",
        )
    )

    db.commit()
    db.refresh(db_tx)
    return db_tx


@router.get("/", response_model=List[TransactionOut])
def list_transactions(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return db.query(Transaction).filter(
        (Transaction.borrower_id == current_user.id) | (Transaction.owner_id == current_user.id)
    ).offset(skip).limit(limit).all()


@router.get("/{tx_id}", response_model=TransactionOut)
def get_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.borrower_id != current_user.id and tx.owner_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    return tx


@router.put("/{tx_id}", response_model=TransactionOut)
def update_transaction(
    tx_id: int,
    tx_in: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    tx = db.query(Transaction).filter(Transaction.id == tx_id).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if tx.owner_id != current_user.id and tx.borrower_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = tx_in.model_dump(exclude_unset=True)
    if "status" in update_data:
        new_status = update_data["status"]
        valid_transitions = {
            "requested": ["negotiating", "agreed", "cancelled"],
            "negotiating": ["agreed", "cancelled"],
            "agreed": ["handed_over", "cancelled"],
            "handed_over": ["received", "cancelled"],
            "received": ["returned", "cancelled"],
            "returned": ["completed"],
        }
        if tx.status not in valid_transitions or new_status not in valid_transitions[tx.status]:
            if current_user.role != "admin":
                raise HTTPException(status_code=400, detail=f"Invalid status transition from {tx.status} to {new_status}")

    for field, value in update_data.items():
        setattr(tx, field, value)

    # Set timestamps for specific statuses
    if "status" in update_data:
        now = datetime.now(timezone.utc)
        new_status = update_data["status"]
        if new_status == "handed_over":
            tx.handover_confirmed_at = now
        elif new_status == "received":
            tx.receipt_confirmed_at = now
        elif new_status == "returned":
            tx.return_confirmed_at = now
        elif new_status == "completed":
            tx.owner_return_confirmed_at = now

        # Notify the other party of the status change
        listing = db.query(Listing).filter(Listing.id == tx.listing_id).first()
        item_name = listing.title if listing else f"listing #{tx.listing_id}"
        status_messages = {
            "agreed":      (tx.borrower_id, "Request accepted!", f"Your request for \"{item_name}\" has been accepted. Arrange a handover on campus."),
            "cancelled":   (tx.borrower_id, "Request cancelled", f"The transaction for \"{item_name}\" was cancelled."),
            "handed_over": (tx.borrower_id, "Item handed over", f"The owner confirmed handing over \"{item_name}\". Please confirm receipt."),
            "returned":    (tx.owner_id,    "Item returned", f"{item_name} has been marked as returned. Please confirm and complete the transaction."),
            "completed":   (tx.borrower_id, "Transaction completed", f"The transaction for \"{item_name}\" is complete. You can now leave a review."),
        }
        if new_status in status_messages:
            notify_user, title, content = status_messages[new_status]
            # Notify the other party (not the one who triggered the update)
            if notify_user != current_user.id:
                _notify(db, notify_user, title, content, "transaction_update")

    db.commit()
    db.refresh(tx)
    return tx


@router.get("/admin/all", response_model=List[TransactionOut])
def admin_list_transactions(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    return db.query(Transaction).offset(skip).limit(limit).all()