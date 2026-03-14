from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
import logging
from sqlmodel import Session, select
from core.database import engine
from models.alert import Alert
import httpx
from core.config import settings
from datetime import datetime

logger = logging.getLogger(__name__)


async def search_jobs_with_jsearch(query: str = None, location: str = None) -> int:
    """Search for jobs using JSearch API and return count"""
    jsearch_api_key = getattr(settings, 'JSEARCH_API_KEY', None)
    jsearch_api_host = getattr(settings, 'JSEARCH_API_HOST', 'jsearch.p.rapidapi.com')

    if not jsearch_api_key:
        return 0

    search_query = query or "Software Engineer"
    if location:
        search_query += f" in {location}"

    url = "https://jsearch.p.rapidapi.com/search"
    params = {
        "query": search_query,
        "page": "1",
        "num_pages": "1",
        "date_posted": "all",
    }

    headers = {
        "X-RapidAPI-Key": jsearch_api_key,
        "X-RapidAPI-Host": jsearch_api_host
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url, params=params, headers=headers)

            if response.status_code == 200:
                result = response.json()
                if result.get("status") in ["OK", "success"] and "data" in result:
                    return len(result["data"])
    except Exception as e:
        logger.error(f"JSearch API error: {e}")

    return 0


class JobAlertScheduler:
    """Scheduler for running job alerts periodically."""

    def __init__(self):
        self.scheduler = AsyncIOScheduler()

    async def check_alerts(self):
        """Check all active alerts and find matching jobs."""
        with Session(engine) as session:
            alerts = session.exec(
                select(Alert).where(Alert.is_active == True)
            ).all()

            for alert in alerts:
                try:
                    # Search for new jobs matching criteria
                    job_count = await search_jobs_with_jsearch(
                        query=alert.search_criteria.get("query"),
                        location=alert.search_criteria.get("location")
                    )

                    # Update alert stats
                    alert.last_run = datetime.utcnow()
                    alert.last_job_count = job_count
                    session.add(alert)
                    session.commit()

                    logger.info(f"Alert '{alert.name}': Found {job_count} new jobs")

                except Exception as e:
                    logger.error(f"Error processing alert {alert.name}: {e}")

    def start(self):
        """Start the scheduler."""
        # Hourly alerts
        self.scheduler.add_job(
            self.check_alerts,
            CronTrigger(minute=0),
            id='hourly_alerts',
            name='Hourly Job Alerts'
        )

        # Daily alerts at 9 AM
        self.scheduler.add_job(
            self.check_alerts,
            CronTrigger(hour=9, minute=0),
            id='daily_alerts',
            name='Daily Job Alerts'
        )

        self.scheduler.start()
        logger.info("✅ Job alert scheduler started")

    def stop(self):
        """Stop the scheduler."""
        self.scheduler.shutdown()
        logger.info("⏹️ Job alert scheduler stopped")


# Global scheduler instance
scheduler = JobAlertScheduler()
