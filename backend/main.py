from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from core.database import create_db_and_tables
from core.config import settings
from api.routes import cv, chat, jobs, alerts, cover_letter
from services.scheduler import scheduler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    logger.info("🚀 Starting AI Employee API...")
    create_db_and_tables()
    scheduler.start()
    logger.info("✅ AI Employee API ready!")
    
    yield
    
    # Shutdown
    logger.info("⏹️ Shutting down AI Employee API...")
    scheduler.stop()


# Create FastAPI app
app = FastAPI(
    title="AI Employee API",
    description="AI-powered job search and application assistant",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(cv.router)
app.include_router(chat.router)
app.include_router(jobs.router)
app.include_router(alerts.router)
app.include_router(cover_letter.router)


@app.get("/", tags=["Root"])
async def root():
    """API root endpoint."""
    return {
        "name": "AI Employee API",
        "version": "1.0.0",
        "description": "AI-powered job search and application assistant",
        "endpoints": {
            "docs": "/docs",
            "health": "/health"
        }
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "services": {
            "api": "running",
            "database": "connected",
            "scheduler": "active"
        }
    }
