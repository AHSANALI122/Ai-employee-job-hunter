from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import Column, JSON, DateTime


class Job(SQLModel, table=True):
    """Job model for storing job listings."""
    
    __tablename__ = "jobs"
    
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    company: str
    location: str
    job_type: str = Field(default="Full-time")
    salary_range: Optional[str] = None
    description: str
    linkedin_url: str
    source: str = Field(default="LinkedIn")
    match_score: float = Field(default=0.0, ge=0, le=100)
    cv_id: Optional[int] = Field(default=None, foreign_key="cvs.id")
    is_saved: bool = Field(default=False)
    is_applied: bool = Field(default=False)
    application_date: Optional[datetime] = None
    extra_data: Dict[str, Any] = Field(sa_column=Column(JSON), default={}, alias="metadata")
    created_at: datetime = Field(sa_column=Column(DateTime, default=datetime.utcnow))
