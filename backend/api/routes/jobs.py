from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select
from typing import Optional, List
from datetime import datetime
import httpx
import json

from core.database import get_session
from models.job import Job
from models.cv import CV
from core.config import settings

router = APIRouter(prefix="/api/jobs", tags=["Job Search"])


async def search_jobs_with_jsearch(
    query: str = None,
    location: str = None,
    job_type: str = None,
    cv_skills: List[str] = None
) -> List[dict]:
    """Search for REAL jobs using JSearch API (aggregates LinkedIn, Indeed, etc.)"""
    
    jsearch_api_key = getattr(settings, 'JSEARCH_API_KEY', None)
    jsearch_api_host = getattr(settings, 'JSEARCH_API_HOST', 'jsearch.p.rapidapi.com')
    
    if not jsearch_api_key:
        print("JSEARCH_API_KEY not configured")
        return []
    
    # Build search parameters
    search_query = query or "Software Engineer"
    if location:
        search_query += f" in {location}"
    
    # Map job types for JSearch (experience levels, not employment types)
    # Note: JSearch doesn't filter by employment type in search, only by experience
    experience_level_map = {
        "Full-time": "under_3_years_experience,more_than_3_years_experience",
        "Part-time": "under_3_years_experience",
        "Contract": "under_3_years_experience,more_than_3_years_experience",
        "Remote": "under_3_years_experience,more_than_3_years_experience",
        "Internship": "under_3_years_experience",
    }
    
    url = "https://jsearch.p.rapidapi.com/search"
    
    params = {
        "query": search_query,
        "page": "1",
        "num_pages": "1",
        "date_posted": "all",
    }
    
    # Add experience level filter if job_type specified
    # Note: We don't use job_requirements for employment type filtering
    # as JSearch doesn't support that directly in search API
    
    headers = {
        "X-RapidAPI-Key": jsearch_api_key,
        "X-RapidAPI-Host": jsearch_api_host
    }
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.get(url, params=params, headers=headers)

            if response.status_code == 200:
                result = response.json()

                # JSearch returns status "OK" not "success"
                if result.get("status") in ["OK", "success"] and "data" in result:
                    jobs_data = result["data"]
                    
                    jobs = []
                    for job in jobs_data[:15]:  # Limit to 15 jobs
                        # Extract employer name
                        employer = job.get("employer_name", "Unknown Company")
                        
                        # Extract location
                        job_location = job.get("job_city", "") or job.get("job_country", "")
                        if job.get("job_state"):
                            job_location = f"{job_location}, {job.get('job_state')}"
                        
                        # Get job description (clean HTML tags)
                        description = job.get("job_description", "")
                        # Remove HTML tags
                        import re
                        description = re.sub(r'<[^>]+>', '', description)[:500]
                        
                        # Calculate match score based on CV skills if available
                        match_score = 85.0
                        if cv_skills:
                            # Simple keyword matching for demo
                            title_lower = job.get("job_title", "").lower()
                            desc_lower = description.lower()
                            skill_matches = sum(1 for skill in cv_skills[:5] 
                                            if skill.lower() in title_lower or skill.lower() in desc_lower)
                            match_score = min(95.0, 75.0 + (skill_matches * 4))
                        
                        jobs.append({
                            "title": job.get("job_title", "Job Position"),
                            "company": employer,
                            "location": job_location or "Remote",
                            "job_type": job.get("job_employment_type", "Full-time"),
                            "salary_range": format_salary(job.get("job_min_salary"), job.get("job_max_salary"), job.get("job_salary_currency", "USD"), job.get("job_salary_period", "YEAR")),
                            "description": description if description else f"{employer} is hiring for this position. Click to view full details.",
                            "linkedin_url": job.get("job_apply_link", job.get("job_google_link", "#")),
                            "source": "LinkedIn",
                            "match_score": round(match_score, 1),
                            "metadata": {
                                "posted_date": job.get("job_posted_at_datetime_utc", "")[:10] if job.get("job_posted_at_datetime_utc") else "Recently",
                                "company_logo": job.get("employer_logo", ""),
                                "job_id": job.get("job_id", ""),
                            }
                        })
                    
                    return jobs
                else:
                    print(f"JSearch API error: {result}")
                    return []
            else:
                print(f"JSearch API HTTP error: {response.status_code}")
                print(f"Response: {response.text}")
                return []
                
    except httpx.TimeoutException:
        print("JSearch API timeout")
        return []
    except Exception as e:
        print(f"JSearch API error: {e}")
        return []


def format_salary(min_sal, max_sal, currency, period) -> str:
    """Format salary range for display"""
    if not min_sal and not max_sal:
        return "Competitive salary"
    
    curr_symbol = {"USD": "$", "EUR": "€", "GBP": "£", "INR": "₹"}.get(currency, currency)
    
    if min_sal and max_sal:
        if period == "HOUR":
            return f"{curr_symbol}{min_sal:,} - {curr_symbol}{max_sal:,}/hour"
        elif period == "MONTH":
            return f"{curr_symbol}{min_sal:,} - {curr_symbol}{max_sal:,}/month"
        else:  # YEAR
            return f"{curr_symbol}{min_sal:,.0f} - {curr_symbol}{max_sal:,.0f}/year"
    elif min_sal:
        return f"From {curr_symbol}{min_sal:,.0f}/year"
    elif max_sal:
        return f"Up to {curr_symbol}{max_sal:,.0f}/year"
    
    return "Competitive salary"


@router.get("/search", summary="Search for jobs")
async def search_jobs(
    query: Optional[str] = Query(default=None, description="Job title or keywords"),
    location: Optional[str] = Query(default=None, description="Job location"),
    job_type: Optional[str] = Query(default=None, description="Full-time, Part-time, Contract, Remote"),
    cv_id: Optional[int] = Query(default=None, description="CV ID for matching"),
    limit: int = Query(default=20, le=100, description="Number of results"),
    session: Session = Depends(get_session)
):
    """
    Search for REAL jobs using JSearch API (aggregates LinkedIn, Indeed, and other job boards).

    If cv_id is provided, jobs will be ranked by match score.
    """
    # Get CV skills if cv_id provided
    cv_skills = None
    if cv_id:
        cv = session.get(CV, cv_id)
        if cv:
            cv_skills = cv.skills

    try:
        # Search jobs via JSearch API (REAL jobs from LinkedIn & other boards)
        jobs_data = await search_jobs_with_jsearch(
            query=query,
            location=location,
            job_type=job_type,
            cv_skills=cv_skills
        )

        print(f"JSearch returned {len(jobs_data)} jobs")

        if not jobs_data:
            return {
                "jobs": [],
                "total": 0,
                "query": query,
                "location": location,
                "message": "No jobs found. Try different search criteria."
            }

        # Save jobs to database and get them with IDs
        saved_jobs = []
        for job_data in jobs_data[:limit]:
            try:
                job = Job(**job_data)
                session.add(job)
                saved_jobs.append(job)
            except Exception as e:
                print(f"Error saving job: {e}")
                continue

        session.commit()
        
        print(f"Saved {len(saved_jobs)} jobs to database")

        # Return jobs from database WITH IDs (convert to plain dict to avoid recursion)
        return {
            "jobs": [
                {
                    "id": job.id,
                    "title": job.title,
                    "company": job.company,
                    "location": job.location,
                    "job_type": job.job_type,
                    "salary_range": job.salary_range,
                    "description": job.description,
                    "linkedin_url": job.linkedin_url,
                    "source": job.source,
                    "match_score": job.match_score,
                    "is_saved": False,
                    "is_applied": False,
                    "metadata": {},
                }
                for job in saved_jobs
            ],
            "total": len(saved_jobs),
            "query": query,
            "location": location
        }

    except Exception as e:
        print(f"Job search error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Job search failed: {str(e)}")


@router.get("/saved", summary="Get saved jobs")
async def get_saved_jobs(
    session: Session = Depends(get_session)
):
    """Get all jobs saved by the user."""
    jobs = session.exec(
        select(Job).where(Job.is_saved == True).order_by(Job.created_at.desc())
    ).all()
    
    return {
        "jobs": jobs,
        "total": len(jobs)
    }


@router.post("/{job_id}/save", summary="Save a job")
async def save_job(
    job_id: int,
    session: Session = Depends(get_session)
):
    """Save a job for later review."""
    job = session.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_saved = True
    session.add(job)
    session.commit()
    
    return {"message": "Job saved successfully", "job_id": job_id}


@router.delete("/{job_id}/save", summary="Unsave a job")
async def unsave_job(
    job_id: int,
    session: Session = Depends(get_session)
):
    """Remove a job from saved list."""
    job = session.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_saved = False
    session.add(job)
    session.commit()
    
    return {"message": "Job removed from saved", "job_id": job_id}


@router.post("/{job_id}/apply", summary="Mark job as applied")
async def mark_applied(
    job_id: int,
    session: Session = Depends(get_session)
):
    """Mark a job as applied."""
    job = session.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_applied = True
    job.application_date = datetime.utcnow()
    session.add(job)
    session.commit()
    
    return {"message": "Job marked as applied", "job_id": job_id}


@router.get("/match/{cv_id}", summary="Get jobs matching CV")
async def get_matched_jobs(
    cv_id: int,
    limit: int = Query(default=20, le=100),
    session: Session = Depends(get_session)
):
    """Get jobs that match a specific CV's skills and experience."""
    cv = session.get(CV, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")
    
    # Search jobs matching CV
    n8n = N8NClient()
    jobs_data = await n8n.search_jobs(
        query=" ".join(cv.skills[:10]),
        cv_id=cv_id,
        limit=limit
    )
    
    return {
        "cv_id": cv_id,
        "cv_skills": cv.skills,
        "jobs": jobs_data,
        "total": len(jobs_data)
    }
