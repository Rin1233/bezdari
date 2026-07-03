from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Group
from schemas import GroupCreate, GroupOut
from auth import get_current_user

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.get("/", response_model=list[GroupOut])
def list_groups(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Group).order_by(Group.name).all()


@router.post("/", response_model=GroupOut)
def create_group(
    data: GroupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.query(Group).filter(Group.name == data.name).first()
    if existing:
        raise HTTPException(400, "Group name already exists")
    group = Group(name=data.name, description=data.description, created_by=current_user.id)
    group.members.append(current_user)
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.post("/{group_id}/join")
def join_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(404, "Group not found")
    if current_user in group.members:
        return {"detail": "Already a member"}
    group.members.append(current_user)
    db.commit()
    return {"detail": "Joined group"}


@router.post("/{group_id}/leave")
def leave_group(
    group_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    group = db.query(Group).filter(Group.id == group_id).first()
    if not group:
        raise HTTPException(404, "Group not found")
    if current_user in group.members:
        group.members.remove(current_user)
        db.commit()
    return {"detail": "Left group"}