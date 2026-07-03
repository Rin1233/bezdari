from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


# ---- Auth ----
class UserCreate(BaseModel):
    username: str
    password: str
    name: str
    birthday: date


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ---- User ----
class GroupShort(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class UserShort(BaseModel):
    id: int
    username: str
    name: str
    birthday: date

    class Config:
        from_attributes = True


class UserDetail(UserShort):
    groups: list[GroupShort] = []
    is_subscribed: bool = False


# ---- Group ----
class GroupCreate(BaseModel):
    name: str
    description: str = ""


class GroupOut(BaseModel):
    id: int
    name: str
    description: str
    created_by: int | None
    members: list[UserShort] = []

    class Config:
        from_attributes = True


# ---- Wishes ----
class WishCreate(BaseModel):
    title: str
    description: str = ""
    link: str = ""


class WishOut(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    link: str

    class Config:
        from_attributes = True


# ---- Chat ----
class ChatMessageCreate(BaseModel):
    text: str


class ChatMessageOut(BaseModel):
    id: int
    friend_id: int
    author_id: int
    author_name: str = ""
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Notifications ----
class NotificationOut(BaseModel):
    id: int
    text: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True