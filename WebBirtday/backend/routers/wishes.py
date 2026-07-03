from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User, Wish
from schemas import WishCreate, WishOut
from auth import get_current_user

router = APIRouter(prefix="/api/wishes", tags=["wishes"])


@router.get("/my", response_model=list[WishOut])
def my_wishes(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return db.query(Wish).filter(Wish.user_id == current_user.id).all()


@router.post("/", response_model=WishOut)
def create_wish(
    data: WishCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    wish = Wish(user_id=current_user.id, **data.model_dump())
    db.add(wish)
    db.commit()
    db.refresh(wish)
    return wish


@router.delete("/{wish_id}")
def delete_wish(
    wish_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    wish = db.query(Wish).filter(Wish.id == wish_id, Wish.user_id == current_user.id).first()
    if not wish:
        raise HTTPException(404, "Wish not found")
    db.delete(wish)
    db.commit()
    return {"detail": "Deleted"}


@router.get("/user/{user_id}", response_model=list[WishOut])
def user_wishes(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return db.query(Wish).filter(Wish.user_id == user_id).all()