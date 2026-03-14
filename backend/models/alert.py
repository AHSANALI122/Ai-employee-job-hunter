from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import Column, JSON, DateTime


class Alert(SQLModel, table=True):
    """Job alert model for storing user alert configurations."""
    
    __tablename__ = "alerts"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id", default=1)
    name: str
    search_criteria: Dict[str, Any] = Field(sa_column=Column(JSON), default={})
    frequency: str = Field(default="daily")
    is_active: bool = Field(default=True)
    last_run: Optional[datetime] = None
    last_job_count: int = Field(default=0)
    notification_email: Optional[str] = None
    created_at: datetime = Field(sa_column=Column(DateTime, default=datetime.utcnow))
