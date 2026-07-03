from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, ChatMessage
from schemas import ChatMessageCreate, ChatMessageOut
from auth import get_current_user

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.get("/{friend_id}", response_model=list[ChatMessageOut])
def get_chat(
    friend_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if friend_id == current_user.id:
        raise HTTPException(403, "Cannot view your own gift discussion chat")
    messages = (
        db.query(ChatMessage)
        .filter(ChatMessage.friend_id == friend_id)
        .order_by(ChatMessage.created_at)
        .all()
    )
    result = []
    for m in messages:
        result.append(
            ChatMessageOut(
                id=m.id,
                friend_id=m.friend_id,
                author_id=m.author_id,
                author_name=m.author.name,
                text=m.text,
                created_at=m.created_at,
            )
        )
    return result


@router.post("/{friend_id}", response_model=ChatMessageOut)
def send_message(
    friend_id: int,
    data: ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if friend_id == current_user.id:
        raise HTTPException(403, "Cannot write in your own gift discussion chat")
    friend = db.query(User).filter(User.id == friend_id).first()
    if not friend:
        raise HTTPException(404, "User not found")
    msg = ChatMessage(
        friend_id=friend_id, author_id=current_user.id, text=data.text
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return ChatMessageOut(
        id=msg.id,
        friend_id=msg.friend_id,
        author_id=msg.author_id,
        author_name=current_user.name,
        text=msg.text,
        created_at=msg.created_at,
    )