from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Form
from sqlmodel import Session, select
from typing import List, Optional
import shutil
from pathlib import Path
from datetime import datetime
import os
import httpx

from core.database import get_session
from models.cv import CV
from core.config import settings

router = APIRouter(prefix="/api/cv", tags=["CV Management"])

# Upload directory
UPLOAD_DIR = Path(__file__).parent.parent.parent / "uploads" / "cvs"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


async def parse_cv_with_gemini(file_path: str, file_name: str) -> dict:
    """Parse CV using Google Gemini API directly"""
    # Try different Gemini API endpoints
    gemini_urls = [
        f"https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key={settings.GEMINI_API_KEY}",
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key={settings.GEMINI_API_KEY}",
    ]
    
    # Read file content
    try:
        with open(file_path, 'rb') as f:
            file_content = f.read()
        
        # Try to decode as text
        try:
            text_content = file_content.decode('utf-8', errors='ignore')
        except:
            text_content = "Binary file"
        
        prompt = f"""Analyze this CV/resume and extract the following information in JSON format:

{{
  "skills": ["list of technical and soft skills"],
  "experience_years": number,
  "education": "highest education level",
  "summary": "brief professional summary",
  "work_history": [],
  "certifications": []
}}

CV Content (first 3000 characters):
{text_content[:3000]}

Return ONLY valid JSON, no other text."""

        # Try each URL
        for gemini_url in gemini_urls:
            try:
                async with httpx.AsyncClient(timeout=60.0) as client:
                    response = await client.post(
                        gemini_url,
                        json={
                            "contents": [{
                                "parts": [{"text": prompt}]
                            }]
                        }
                    )
                    
                    if response.status_code == 200:
                        result = response.json()
                        
                        if "candidates" in result and len(result["candidates"]) > 0:
                            import json
                            content = result["candidates"][0]["content"]["parts"][0]["text"]
                            content = content.replace('```json', '').replace('```', '').strip()
                            try:
                                parsed_data = json.loads(content)
                                return parsed_data
                            except:
                                pass
            except Exception as url_error:
                print(f"URL {gemini_url} failed: {url_error}")
                continue
        
        # If all URLs fail, return EMPTY skills (NOT hardcoded defaults)
        # This prevents fake skills from being stored in database
        return {
            "skills": [],  # EMPTY - no hardcoded skills
            "experience_years": 0,
            "education": "",
            "summary": "AI parsing unavailable - please enter manually",
            "work_history": [],
            "certifications": []
        }
        
    except Exception as e:
        return {
            "skills": ["Skill extraction unavailable"],
            "experience_years": 0,
            "education": "Not specified",
            "summary": f"Error: {str(e)}",
            "work_history": [],
            "certifications": []
        }


@router.post("/upload", summary="Upload and parse CV")
async def upload_cv(
    file: UploadFile = File(..., description="CV file (PDF, DOCX, TXT)"),
    user_id: int = Form(default=1),
    session: Session = Depends(get_session)
):
    """
    Upload a CV file and automatically parse it using AI.

    Supported formats: PDF, DOCX, TXT
    Maximum size: 10MB
    """
    # Validate file type
    allowed_types = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain"
    ]

    if file.content_type not in allowed_types and file.content_type not in ["application/octet-stream"]:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(allowed_types)}"
        )

    # Save file
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_filename = f"{user_id}_{timestamp}_{file.filename.replace(' ', '_')}"
    file_path = UPLOAD_DIR / safe_filename

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Get file size
        file_size = os.path.getsize(file_path)

        # Parse CV using Gemini API directly
        parsed_data = await parse_cv_with_gemini(str(file_path), safe_filename)

        # Create CV record
        cv = CV(
            user_id=user_id,
            file_path=str(file_path),
            file_name=file.filename,
            file_size=file_size,
            parsed_data=parsed_data,
            skills=parsed_data.get("skills", []),
            experience_years=parsed_data.get("experience_years", 0),
            education=parsed_data.get("education", ""),
            summary=parsed_data.get("summary", "")
        )

        session.add(cv)
        session.commit()
        session.refresh(cv)

        return {
            "message": "CV uploaded and parsed successfully",
            "cv_id": cv.id,
            "file_name": cv.file_name,
            "skills_found": len(cv.skills),
            "parsed_data": parsed_data
        }

    except Exception as e:
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")


@router.get("/", summary="Get all CVs for user")
async def get_cvs(
    user_id: int = 1,
    session: Session = Depends(get_session)
):
    """Get all CVs uploaded by the user."""
    cvs = session.exec(
        select(CV)
        .where(CV.user_id == user_id)
        .order_by(CV.created_at.desc())
    ).all()
    
    return {
        "cvs": [
            {
                "id": cv.id,
                "file_name": cv.file_name,
                "skills": cv.skills,
                "experience_years": cv.experience_years,
                "education": cv.education,
                "created_at": cv.created_at.isoformat(),
                "is_active": cv.is_active
            }
            for cv in cvs
        ],
        "total": len(cvs)
    }


@router.get("/{cv_id}", summary="Get specific CV details")
async def get_cv(
    cv_id: int,
    session: Session = Depends(get_session)
):
    """Get detailed information about a specific CV."""
    cv = session.get(CV, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    return {
        "cv": {
            "id": cv.id,
            "file_name": cv.file_name,
            "file_size": cv.file_size,
            "skills": cv.skills,
            "experience_years": cv.experience_years,
            "education": cv.education,
            "summary": cv.summary,
            "parsed_data": cv.parsed_data,
            "created_at": cv.created_at.isoformat(),
            "updated_at": cv.updated_at.isoformat()
        }
    }


@router.put("/{cv_id}/activate", summary="Activate a CV")
async def activate_cv(
    cv_id: int,
    session: Session = Depends(get_session)
):
    """Set a CV as active (used for job matching)."""
    cv = session.get(CV, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    # Deactivate all other CVs for this user
    other_cvs = session.exec(
        select(CV).where(CV.user_id == cv.user_id, CV.id != cv_id)
    ).all()
    for other_cv in other_cvs:
        other_cv.is_active = False
        session.add(other_cv)
    
    cv.is_active = True
    session.add(cv)
    session.commit()
    
    return {"message": "CV activated successfully", "cv_id": cv_id}


@router.delete("/{cv_id}", summary="Delete a CV")
async def delete_cv(
    cv_id: int,
    session: Session = Depends(get_session)
):
    """Delete a CV and its associated file."""
    cv = session.get(CV, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    # Delete physical file
    file_path = Path(cv.file_path)
    if file_path.exists():
        file_path.unlink()
    
    # Delete database record
    session.delete(cv)
    session.commit()
    
    return {"message": "CV deleted successfully"}
