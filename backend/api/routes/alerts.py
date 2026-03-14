from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

from core.database import get_session
from models.alert import Alert
from services.scheduler import scheduler

router = APIRouter(prefix="/api/alerts", tags=["Job Alerts"])


class AlertCreateRequest(BaseModel):
    """Request model for creating an alert."""
    name: str
    search_criteria: dict
    frequency: str = "daily"
    notification_email: Optional[str] = None
    user_id: int = 1


class AlertUpdateRequest(BaseModel):
    """Request model for updating an alert."""
    name: Optional[str] = None
    frequency: Optional[str] = None
    search_criteria: Optional[dict] = None


@router.post("/create", summary="Create a job alert")
async def create_alert(
    request: AlertCreateRequest,
    session: Session = Depends(get_session)
):
    """
    Create a new job alert.

    frequency: "hourly", "daily", or "weekly"
    search_criteria: {"query": "...", "location": "...", "filters": {...}}
    """
    if request.frequency not in ["hourly", "daily", "weekly"]:
        raise HTTPException(
            status_code=400,
            detail="Frequency must be 'hourly', 'daily', or 'weekly'"
        )

    alert = Alert(
        user_id=request.user_id,
        name=request.name,
        search_criteria=request.search_criteria,
        frequency=request.frequency,
        notification_email=request.notification_email
    )

    session.add(alert)
    session.commit()
    session.refresh(alert)

    return {
        "message": "Job alert created successfully",
        "alert": {
            "id": alert.id,
            "name": alert.name,
            "frequency": alert.frequency,
            "is_active": alert.is_active
        }
    }


@router.get("/", summary="Get all job alerts")
async def get_alerts(
    user_id: int = 1,
    session: Session = Depends(get_session)
):
    """Get all job alerts for the user."""
    alerts = session.exec(
        select(Alert)
        .where(Alert.user_id == user_id)
        .order_by(Alert.created_at.desc())
    ).all()
    
    return {
        "alerts": [
            {
                "id": alert.id,
                "name": alert.name,
                "search_criteria": alert.search_criteria,
                "frequency": alert.frequency,
                "is_active": alert.is_active,
                "last_run": alert.last_run.isoformat() if alert.last_run else None,
                "last_job_count": alert.last_job_count,
                "created_at": alert.created_at.isoformat()
            }
            for alert in alerts
        ],
        "total": len(alerts)
    }


@router.put("/{alert_id}/toggle", summary="Toggle alert active status")
async def toggle_alert(
    alert_id: int,
    session: Session = Depends(get_session)
):
    """Activate or deactivate a job alert."""
    alert = session.get(Alert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_active = not alert.is_active
    session.add(alert)
    session.commit()
    
    status = "activated" if alert.is_active else "deactivated"
    return {
        "message": f"Alert {status}",
        "alert_id": alert_id,
        "is_active": alert.is_active
    }


@router.put("/{alert_id}/update", summary="Update alert settings")
async def update_alert(
    alert_id: int,
    request: AlertUpdateRequest,
    session: Session = Depends(get_session)
):
    """Update job alert settings."""
    alert = session.get(Alert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    if request.name is not None:
        alert.name = request.name
    if request.frequency is not None:
        alert.frequency = request.frequency
    if request.search_criteria is not None:
        alert.search_criteria = request.search_criteria

    session.add(alert)
    session.commit()

    return {"message": "Alert updated successfully", "alert_id": alert_id}


@router.delete("/{alert_id}", summary="Delete a job alert")
async def delete_alert(
    alert_id: int,
    session: Session = Depends(get_session)
):
    """Delete a job alert."""
    alert = session.get(Alert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    session.delete(alert)
    session.commit()
    
    return {"message": "Alert deleted successfully", "alert_id": alert_id}


@router.post("/{alert_id}/run-now", summary="Run alert immediately")
async def run_alert_now(
    alert_id: int,
    session: Session = Depends(get_session)
):
    """Trigger a job alert to run immediately."""
    alert = session.get(Alert, alert_id)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    # Trigger scheduler manually
    await scheduler.check_alerts()
    
    return {
        "message": "Alert triggered successfully",
        "alert_id": alert_id
    }
