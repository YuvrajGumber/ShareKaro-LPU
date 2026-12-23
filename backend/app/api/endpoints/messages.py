import os
import time
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional

from app.config import settings
from app.database import get_db
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.notification import Notification
from app.models.user import User
from app.schemas.message import MessageCreate, MessageUpdate, MessageOut, ConversationOut
from app.api.deps import get_current_active_user

router = APIRouter()


def _fire_notification(db: Session, user_id: int, title: str, content: str, type_: str):
    """Create an in-app notification for a user."""
    db.add(Notification(user_id=user_id, title=title, content=content, type=type_))


@router.get("/conversations", response_model=List[ConversationOut])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    convs = db.query(Conversation).filter(
        (Conversation.participant1_id == current_user.id)
        | (Conversation.participant2_id == current_user.id)
    ).all()

    result = []
    for c in convs:
        last = (
            db.query(Message)
            .filter(Message.conversation_id == c.id)
            .order_by(Message.created_at.desc())
            .first()
        )
        # Dynamically attach last_message so the schema can serialize it
        c.last_message = last.content if last else None
        result.append(c)
    return result


@router.post("/conversations", response_model=ConversationOut)
def create_or_get_conversation(
    participant2_id: int,
    listing_id: Optional[int] = None,
    listing_title: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    if participant2_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot start a conversation with yourself")

    # Return existing conversation if one already exists for this pair
    conv = db.query(Conversation).filter(
        (
            (Conversation.participant1_id == current_user.id)
            & (Conversation.participant2_id == participant2_id)
        )
        | (
            (Conversation.participant1_id == participant2_id)
            & (Conversation.participant2_id == current_user.id)
        )
    ).first()

    if not conv:
        conv = Conversation(
            participant1_id=current_user.id,
            participant2_id=participant2_id,
            listing_id=listing_id,
            listing_title=listing_title,
        )
        db.add(conv)
        db.flush()  # get conv.id before commit

        # Notify the other user that someone wants to chat
        subject = f'about "{listing_title}"' if listing_title else "about an item"
        _fire_notification(
            db,
            user_id=participant2_id,
            title="New message request",
            content=f"{current_user.full_name} started a conversation with you {subject}.",
            type_="new_message",
        )
        db.commit()
        db.refresh(conv)
    else:
        changed = False
        if listing_id and not conv.listing_id:
            conv.listing_id = listing_id
            changed = True
        if listing_title and not conv.listing_title:
            conv.listing_title = listing_title
            changed = True
        if changed:
            db.commit()
            db.refresh(conv)

    last = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.desc())
        .first()
    )
    conv.last_message = last.content if last else None
    return conv


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageOut])
def get_messages(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conv.participant1_id != current_user.id and conv.participant2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    return (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
        .all()
    )


@router.post(
    "/conversations/{conversation_id}/messages",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
)
def send_message(
    conversation_id: int,
    msg_in: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conv.participant1_id != current_user.id and conv.participant2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    db_msg = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        content=msg_in.content,
        transaction_id=msg_in.transaction_id,
    )
    db.add(db_msg)

    # Notify the other participant
    other_id = (
        conv.participant2_id
        if conv.participant1_id == current_user.id
        else conv.participant1_id
    )
    preview = msg_in.content[:80] + ("…" if len(msg_in.content) > 80 else "")
    _fire_notification(
        db,
        user_id=other_id,
        title=f"New message from {current_user.full_name}",
        content=preview,
        type_="new_message",
    )

    db.commit()
    db.refresh(db_msg)
    return db_msg


@router.post(
    "/conversations/{conversation_id}/upload",
    response_model=MessageOut,
    status_code=status.HTTP_201_CREATED,
)
async def upload_message_attachment(
    conversation_id: int,
    file: UploadFile = File(...),
    content: str = Form(""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conv.participant1_id != current_user.id and conv.participant2_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    os.makedirs(settings.local_storage_path, exist_ok=True)
    safe_name = os.path.basename(file.filename or "attachment")
    filename = f"msg_{conversation_id}_{int(time.time() * 1000)}_{safe_name}"
    file_path = os.path.join(settings.local_storage_path, filename)
    data = await file.read()
    with open(file_path, "wb") as f:
        f.write(data)

    ct = (file.content_type or "").lower()
    if ct.startswith("image/"):
        att_type = "image"
    elif ct.startswith("audio/") or safe_name.lower().endswith((".webm", ".ogg", ".mp3", ".m4a", ".wav")):
        att_type = "audio"
    else:
        att_type = "file"

    db_msg = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        content=content or "",
        attachment_url=f"/uploads/{filename}",
        attachment_type=att_type,
        attachment_name=safe_name,
    )
    db.add(db_msg)

    other_id = (
        conv.participant2_id
        if conv.participant1_id == current_user.id
        else conv.participant1_id
    )
    label = "a photo" if att_type == "image" else ("a voice note" if att_type == "audio" else f"file {safe_name}")
    _fire_notification(
        db,
        user_id=other_id,
        title=f"New message from {current_user.full_name}",
        content=f"Sent {label}" + (f": {content[:60]}" if content else ""),
        type_="new_message",
    )

    db.commit()
    db.refresh(db_msg)
    return db_msg


@router.put("/conversations/{conversation_id}/messages/{message_id}", response_model=MessageOut)
def edit_message(
    conversation_id: int,
    message_id: int,
    msg_in: MessageUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    msg = db.query(Message).filter(
        Message.id == message_id,
        Message.conversation_id == conversation_id,
    ).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    if msg.sender_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only edit your own messages")
    if not msg_in.content.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    msg.content = msg_in.content.strip()
    msg.is_edited = True
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/conversations/{conversation_id}/messages/{message_id}")
def delete_message(
    conversation_id: int,
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    msg = db.query(Message).filter(
        Message.id == message_id,
        Message.conversation_id == conversation_id,
    ).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")
    if msg.sender_id != current_user.id:
        raise HTTPException(status_code=403, detail="You can only delete your own messages")
    db.delete(msg)
    db.commit()
    return {"message": "Message deleted"}
