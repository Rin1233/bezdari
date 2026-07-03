from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Group
from auth import get_current_user

router = APIRouter(prefix="/api/subscribe", tags=["subscriptions"])


@router.post("/user/{target_id}")
def subscribe_to_user(
    target_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if target_id == current_user.id:
        raise HTTPException(400, "Cannot subscribe to yourself")
    target = db.query(User).filter(User.id == target_id).first()
    if not target:
        raise HTTPException(404, "User not found")
    if target in current_user.subscribed_to:
        return {"detail": "Already subscribed"}
    current_user.subscribed_to.append(target)
    db.commit()
    return {"detail": "Subscribed"}


@router.delete("/user/{target_id}")
def unsubscribe_from_user(
    target_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    target = db.query(User).filter(User.id == target_id).first()
    if not target:
        raise HTTPException(404, "User not found")
    if target in current_user.subscribed_to:
        current_user.subscribed_to.remove(target)
        db.commit()
    return {"detail": "Unsubscribed"}


@router.post("/group/{group_id}")
def subscribe_to_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(404, "Group not found")
    if group in current_user.subscribed_groups:
        return {"detail": "Already subscribed"}
    current_user.subscribed_groups.append(group)
    db.commit()
    return {"detail": "Subscribed to group"}


@router.delete("/group/{group_id}")
def unsubscribe_from_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(404, "Group not found")
    if group in current_user.subscribed_groups:
        current_user.subscribed_groups.remove(group)
        db.commit()
    return {"detail": "Unsubscribed from group"}


@router.get("/my")
def my_subscriptions(current_user: User = Depends(get_current_user)):
    return {
        "users": [
            {"id": u.id, "name": u.name, "birthday": str(u.birthday)}
            for u in current_user.subscribed_to
        ],
        "groups": [
            {"id": g.id, "name": g.name} for g in current_user.subscribed_groups
        ],
    }