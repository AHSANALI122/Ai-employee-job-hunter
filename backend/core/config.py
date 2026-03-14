from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # API Keys
    GEMINI_API_KEY: str
    JSEARCH_API_KEY: str = ""  # Optional for JSearch API
    JSEARCH_API_HOST: str = "jsearch.p.rapidapi.com"
    
    # Service URLs
    N8N_URL: str = "http://n8n:5678"
    BACKEND_URL: str = "http://localhost:8000"
    FRONTEND_URL: str = "http://localhost:3000"
    
    # Database
    DATABASE_URL: str = "sqlite:///./data/ai_employee.db"
    
    # CORS Origins
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
    ]
    
    # Default User ID (for single-user mode)
    DEFAULT_USER_ID: int = 1
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
