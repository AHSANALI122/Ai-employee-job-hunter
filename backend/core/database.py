from sqlmodel import SQLModel, create_engine, Session
from typing import Generator
from core.config import settings


# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    echo=True,
    connect_args={"check_same_thread": False}  # SQLite specific
)


def create_db_and_tables():
    """Create database tables on startup."""
    SQLModel.metadata.create_all(engine)
    print("✅ Database tables created successfully")


def get_session() -> Generator[Session, None, None]:
    """Dependency for getting database session."""
    session = Session(engine)
    try:
        yield session
    finally:
        session.close()
