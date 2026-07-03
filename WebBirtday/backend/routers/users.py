from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import UserCreate, UserLogin, Token, UserShort, UserDetail
from auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token)
def register(data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == data.username).first()
    if existing:
        raise HTTPException(400, "Username already taken")
    user = User(
        username=data.username,
        hashed_password=hash_password(data.password),
        name=data.name,
        birthday=data.birthday,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": user.id})
    return Token(access_token=token)


@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == data.username).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(401, "Invalid credentials")
    token = create_access_token({"sub": user.id})
    return Token(access_token=token)


@router.get("/me", response_model=UserShort)
def me(current_user: User = Depends(get_current_user)):
    return current_user


# ---------- Users browsing ----------
users_router = APIRouter(prefix="/api/users", tags=["users"])


@users_router.get("/", response_model=list[UserShort])
def list_users(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(User).order_by(User.name).all()


@users_router.get("/{user_id}", response_model=UserDetail)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    is_subscribed = user in current_user.subscribed_to
    return UserDetail(
        id=user.id,
        username=user.username,
        name=user.name,
        birthday=user.birthday,
        groups=[{"id": g.id, "name": g.name} for g in user.groups],
        is_subscribed=is_subscribed,
    )