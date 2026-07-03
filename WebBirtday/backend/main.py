from contextlib import asynccontextmanager
from datetime import date, timedelta, datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler

from database import engine, SessionLocal, Base
from models import User, Notification, Group
from routers.users import router as auth_router, users_router
from routers.friends import router as friends_router
from routers.groups import router as groups_router
from routers.wishes import router as wishes_router
from routers.chat import router as chat_router
from routers.notifications import router as notifications_router


def check_birthdays():
    """
    Фоновая задача: проверяет приближающиеся дни рождения (через 7 и 1 день)
    и создаёт уведомления для подписчиков.
    """
    db = SessionLocal()
    try:
        today = date.today()
        for days_ahead in [7, 3, 1]:
            target_date = today + timedelta(days=days_ahead)
            # Находим пользователей, у которых ДР совпадает (месяц + день)
            all_users = db.query(User).all()
            for user in all_users:
                if user.birthday.month == target_date.month and user.birthday.day == target_date.day:
                    # Уведомляем прямых подписчиков
                    notified_ids = set()
                    for subscriber in user.subscribers:
                        if subscriber.id not in notified_ids:
                            _create_notification(
                                db, subscriber.id,
                                f"🎂 Через {days_ahead} дн. день рождения у {user.name} "
                                f"({target_date.strftime('%d.%m')})!"
                            )
                            notified_ids.add(subscriber.id)

                    # Уведомляем подписчиков групп, в которых состоит именинник
                    for group in user.groups:
                        for subscriber in group.group_subscribers:
                            if subscriber.id != user.id and subscriber.id not in notified_ids:
                                _create_notification(
                                    db, subscriber.id,
                                    f"🎂 Через {days_ahead} дн. день рождения у {user.name} "
                                    f"(группа «{group.name}», {target_date.strftime('%d.%m')})!"
                                )
                                notified_ids.add(subscriber.id)
        db.commit()
    finally:
        db.close()


def _create_notification(db, user_id: int, text: str):
    """Создаёт уведомление, если аналогичного сегодня ещё не было."""
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    exists = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.text == text,
            Notification.created_at >= today_start,
        )
        .first()
    )
    if not exists:
        db.add(Notification(user_id=user_id, text=text))


scheduler = BackgroundScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    # Проверяем дни рождения каждый день в 09:00 и при старте
    scheduler.add_job(check_birthdays, "cron", hour=9, minute=0)
    scheduler.add_job(check_birthdays)  # разовый запуск при старте
    scheduler.start()
    yield
    scheduler.shutdown()


app = FastAPI(title="Birthday Organizer", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(friends_router)
app.include_router(groups_router)
app.include_router(wishes_router)
app.include_router(chat_router)
app.include_router(notifications_router)


@app.get("/")
def root():
    return {"message": "Birthday Organizer API"}