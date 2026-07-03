from sqlalchemy import (
    Column, Integer, String, Date, DateTime, ForeignKey, Table, Boolean, Text
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base

# Ассоциативная таблица: пользователь <-> группа
user_group = Table(
    "user_group",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("group_id", Integer, ForeignKey("groups.id"), primary_key=True),
)

# Подписки на друга
subscriptions = Table(
    "subscriptions",
    Base.metadata,
    Column("subscriber_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("target_id", Integer, ForeignKey("users.id"), primary_key=True),
)

# Подписки на группу
group_subscriptions = Table(
    "group_subscriptions",
    Base.metadata,
    Column("subscriber_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("group_id", Integer, ForeignKey("groups.id"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    name = Column(String(200), nullable=False)
    birthday = Column(Date, nullable=False)

    groups = relationship("Group", secondary=user_group, back_populates="members")
    wishes = relationship("Wish", back_populates="owner", cascade="all, delete-orphan")

    # Люди, на которых я подписан
    subscribed_to = relationship(
        "User",
        secondary=subscriptions,
        primaryjoin=id == subscriptions.c.subscriber_id,
        secondaryjoin=id == subscriptions.c.target_id,
        backref="subscribers",
    )

    # Группы, на которые я подписан (для уведомлений)
    subscribed_groups = relationship(
        "Group", secondary=group_subscriptions, backref="group_subscribers"
    )


class Group(Base):
    __tablename__ = "groups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, unique=True)
    description = Column(Text, default="")
    created_by = Column(Integer, ForeignKey("users.id"))

    members = relationship("User", secondary=user_group, back_populates="groups")


class Wish(Base):
    __tablename__ = "wishes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(300), nullable=False)
    description = Column(Text, default="")
    link = Column(String(500), default="")

    owner = relationship("User", back_populates="wishes")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    # Страница друга (именинника), на которой идёт обсуждение
    friend_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    # Автор сообщения
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    author = relationship("User", foreign_keys=[author_id])


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    text = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User")