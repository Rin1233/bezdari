from fastapi import FastAPI
from sqlalchemy import create_engine, Column, Integer, String, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from fastapi.middleware.cors import CORSMiddleware

# --- Настройка базы данных ---
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# --- Модель данных (пример) ---
class Item(Base):
    __tablename__ = "items"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    done = Column(Boolean, default=False)

# Создаем таблицы в базе данных
Base.metadata.create_all(bind=engine)

# --- Создание приложения FastAPI ---
app = FastAPI()

# --- Настройка CORS (чтобы фронтенд мог обращаться к API) ---
origins = ["http://localhost:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Пример эндпоинта ---
@app.get("/")
def read_root():
    return {"message": "Hello World from FastAPI!"}

@app.get("/items")
def read_items():
    # Здесь будет логика получения данных из БД
    return [{"id": 1, "title": "Item 1", "description": "Test item", "done": False}]