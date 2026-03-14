from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from typing import Optional
from pydantic import BaseModel
import httpx
import json
import re

from core.database import get_session
from models.cv import CV
from core.config import settings

router = APIRouter(prefix="/api/cover-letter", tags=["Cover Letter Generation"])


class CoverLetterRequest(BaseModel):
    job_description: str
    company_name: Optional[str] = None
    job_title: Optional[str] = None
    cv_id: int
    custom_notes: Optional[str] = None


async def generate_cover_letter_with_gemini(cv_data: dict, job_description: str, company_name: str, job_title: str, cv_skills: list = None, cv_experience: int = None) -> str:
    """Generate cover letter - uses AI ONLY if CV has actual skills"""

    # Get actual skills from database (NOT from parsed_data)
    actual_skills = cv_skills if cv_skills and len(cv_skills) > 0 else []
    actual_experience = cv_experience if cv_experience and cv_experience > 0 else 0

    # IF NO SKILLS IN CV - DO NOT USE AI (AI keeps hallucinating)
    # Use a safe template instead
    if len(actual_skills) == 0:
        print("⚠️ NO SKILLS IN CV - Using safe template (no AI)")
        return _generate_safe_template(
            job_description=job_description,
            company_name=company_name,
            job_title=job_title,
            experience=actual_experience,
            education=cv_data.get('education', '') if cv_data else '',
            summary=cv_data.get('summary', '') if cv_data else ''
        )

    # ONLY use AI if CV has actual skills
    print(f"✅ CV has {len(actual_skills)} skills - Using AI generation")
    skills_text = ', '.join(actual_skills[:10])
    experience_text = f'{actual_experience} years' if actual_experience > 0 else 'professional experience'
    education = cv_data.get('education', '') if cv_data else ''
    summary = cv_data.get('summary', '') if cv_data else ''

    prompt = f"""Write a cover letter using ONLY these facts from the candidate's CV:

SKILLS (use ONLY these, no others): {skills_text}
EXPERIENCE: {experience_text}
EDUCATION: {education if education else 'Not specified'}
SUMMARY: {summary if summary else 'Not specified'}

JOB: {job_title or 'Position'} at {company_name or 'Company'}

JOB DESCRIPTION:
{job_description}

RULES:
- Mention ONLY the skills listed above: {skills_text}
- Do NOT add any skills not listed
- Keep it professional, 3-4 paragraphs

Return ONLY the cover letter text."""

    gemini_url = f"https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key={settings.GEMINI_API_KEY}"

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
                    content = result["candidates"][0]["content"]["parts"][0]["text"]
                    content = re.sub(r'```.*?```', '', content, flags=re.DOTALL)
                    content = content.replace('*', '').replace('#', '').strip()
                    return content

    except Exception as e:
        print(f"Gemini API error: {e}")

    # Fallback if AI fails
    return _generate_safe_template(
        job_description=job_description,
        company_name=company_name,
        job_title=job_title,
        experience=actual_experience,
        education=education,
        summary=summary,
        skills=actual_skills
    )


def _generate_safe_template(job_description: str, company_name: str, job_title: str, 
                           experience: int, education: str, summary: str, skills: list = None) -> str:
    """Generate cover letter using template - NO AI, safe for any CV"""
    
    # Build experience line
    if experience > 0:
        exp_line = f"With {experience} years of professional experience"
    else:
        exp_line = "As a motivated professional"

    # Build education line
    edu_line = ""
    if education and education.strip():
        edu_line = f" I hold a {education}."

    # Build summary line
    summary_line = ""
    if summary and summary.strip():
        summary_line = f" {summary}"

    # If skills exist, mention them generically (not specific technologies)
    skills_line = ""
    if skills and len(skills) > 0:
        skills_line = f" My expertise includes {', '.join(skills[:5])}."
    else:
        skills_line = " I am a quick learner with strong analytical and problem-solving abilities."

    return f"""Dear Hiring Manager,

I am writing to express my sincere interest in the {job_title or 'position'} at {company_name or 'your organization'}.

{exp_line},{skills_line}{edu_line}{summary_line}

I have carefully reviewed the job description and am excited about this opportunity. I am confident that my background and dedication would allow me to contribute effectively to your team.

Thank you for considering my application. I would welcome the opportunity to discuss how my qualifications align with your needs.

Sincerely,
[Your Name]"""


@router.post("/generate", summary="Generate a cover letter")
async def generate_cover_letter(
    request: CoverLetterRequest,
    session: Session = Depends(get_session)
):
    """
    Generate a personalized cover letter using Google Gemini AI.

    The AI will analyze the CV and job description to create
    a tailored cover letter highlighting relevant skills and experience.
    """
    # Get CV
    cv = session.get(CV, request.cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")

    # DEBUG: Log the actual CV data being used
    print(f"=== COVER LETTER GENERATION DEBUG ===")
    print(f"CV ID: {request.cv_id}")
    print(f"CV File Name: {cv.file_name}")
    print(f"CV Skills: {cv.skills}")
    print(f"CV Experience Years: {cv.experience_years}")
    print(f"CV Education: {cv.education}")
    print(f"CV Summary: {cv.summary}")
    print(f"CV Parsed Data: {cv.parsed_data}")
    print(f"=====================================")

    try:
        cover_letter = await generate_cover_letter_with_gemini(
            cv_data=cv.parsed_data,
            job_description=request.job_description,
            company_name=request.company_name or "",
            job_title=request.job_title or "",
            cv_skills=cv.skills,  # Pass skills from database
            cv_experience=cv.experience_years  # Pass experience from database
        )

        return {
            "cover_letter": cover_letter,
            "cv_id": request.cv_id,
            "company": request.company_name,
            "job_title": request.job_title,
            "generated_at": "now",
            # DEBUG: Return CV data used for debugging
            "debug_cv_skills": cv.skills,
            "debug_cv_experience": cv.experience_years,
        }

    except Exception as e:
        print(f"Error generating cover letter: {e}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")


@router.post("/generate-from-job", summary="Generate cover letter from saved job")
async def generate_from_job(
    job_id: int,
    cv_id: int,
    session: Session = Depends(get_session)
):
    """Generate a cover letter using a saved job posting."""
    from models.job import Job

    job = session.get(Job, job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    cv = session.get(CV, cv_id)
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found")

    try:
        cover_letter = await generate_cover_letter_with_gemini(
            cv_data=cv.parsed_data,
            job_description=job.description,
            company_name=job.company,
            job_title=job.title
        )

        return {
            "cover_letter": cover_letter,
            "job_id": job_id,
            "cv_id": cv_id,
            "company": job.company,
            "title": job.title
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")
