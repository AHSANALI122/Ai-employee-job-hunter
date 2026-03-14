from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional


class Feedback(SQLModel, table=True):
    """Feedback model for storing user feedback."""

    __tablename__ = "feedback"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_name: Optional[str] = Field(default=None, max_length=100)
    user_email: Optional[str] = Field(default=None, max_length=255)
    rating: int = Field(default=5, ge=1, le=5)  # 1-5 stars
    category: str = Field(default="general", max_length=50)  # general, bug, feature, other
    message: str = Field(max_length=2000)
    page: Optional[str] = Field(default=None, max_length=100)  # Which page feedback was from
    created_at: datetime = Field(default_factory=datetime.utcnow)
    is_read: bool = Field(default=False)
