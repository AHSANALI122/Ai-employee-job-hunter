from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy import Column, JSON, DateTime


class CV(SQLModel, table=True):
    """CV model for storing uploaded and parsed CV data."""
    
    __tablename__ = "cvs"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id", default=1)
    file_path: str
    file_name: str
    file_size: int = Field(default=0)
    parsed_data: Dict[str, Any] = Field(sa_column=Column(JSON), default={})
    skills: List[str] = Field(sa_column=Column(JSON), default=[])
    experience_years: int = Field(default=0)
    education: str = Field(default="")
    summary: str = Field(default="")
    is_active: bool = Field(default=True)
    created_at: datetime = Field(sa_column=Column(DateTime, default=datetime.utcnow))
    updated_at: datetime = Field(sa_column=Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow))
