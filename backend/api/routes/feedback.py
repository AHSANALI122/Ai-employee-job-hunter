from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime

from core.database import get_session
from models.feedback import Feedback

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


@router.post("/submit", summary="Submit user feedback")
async def submit_feedback(
    rating: int,
    message: str,
    category: str = "general",
    user_name: Optional[str] = None,
    user_email: Optional[str] = None,
    page: Optional[str] = None,
    session: Session = Depends(get_session)
):
    """
    Submit feedback about the application.

    - **rating**: 1-5 stars
    - **message**: Feedback message (required)
    - **category**: general, bug, feature, other
    - **user_name**: Optional user name
    - **user_email**: Optional email for follow-up
    - **page**: Which page the feedback was from
    """
    if rating < 1 or rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    if not message or len(message.strip()) == 0:
        raise HTTPException(status_code=400, detail="Feedback message is required")

    feedback = Feedback(
        user_name=user_name,
        user_email=user_email,
        rating=rating,
        category=category,
        message=message,
        page=page
    )

    session.add(feedback)
    session.commit()
    session.refresh(feedback)

    return {
        "message": "Thank you for your feedback!",
        "feedback_id": feedback.id
    }


@router.get("/", summary="Get all feedback (admin)")
async def get_feedback(
    is_read: Optional[bool] = None,
    category: Optional[str] = None,
    limit: int = 50,
    session: Session = Depends(get_session)
):
    """Get all feedback (for admin purposes)."""
    query = select(Feedback).order_by(Feedback.created_at.desc()).limit(limit)

    if is_read is not None:
        query = query.where(Feedback.is_read == is_read)
    if category is not None:
        query = query.where(Feedback.category == category)

    feedbacks = session.exec(query).all()

    return {
        "feedbacks": [
            {
                "id": f.id,
                "user_name": f.user_name,
                "user_email": f.user_email,
                "rating": f.rating,
                "category": f.category,
                "message": f.message,
                "page": f.page,
                "created_at": f.created_at.isoformat(),
                "is_read": f.is_read
            }
            for f in feedbacks
        ],
        "total": len(feedbacks)
    }


@router.put("/{feedback_id}/read", summary="Mark feedback as read")
async def mark_feedback_read(
    feedback_id: int,
    session: Session = Depends(get_session)
):
    """Mark a feedback as read."""
    feedback = session.get(Feedback, feedback_id)
    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")

    feedback.is_read = True
    session.add(feedback)
    session.commit()

    return {"message": "Feedback marked as read", "feedback_id": feedback_id}
