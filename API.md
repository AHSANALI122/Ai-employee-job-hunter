# AI Employee - API Documentation

## Base URL

```
http://localhost:8000
```

## Interactive API Docs

Swagger UI: http://localhost:8000/docs

---

## Table of Contents

1. [CV Management](#cv-management)
2. [Job Search](#job-search)
3. [Conversational Chat](#conversational-chat)
4. [Job Alerts](#job-alerts)
5. [Cover Letter](#cover-letter)

---

## CV Management

### Upload CV

**POST** `/api/cv/upload`

Upload and parse a CV file.

**Request:**
```
Content-Type: multipart/form-data

Form Data:
- file: File (PDF/DOCX/TXT, max 10MB)
- user_id: Integer (default: 1)
```

**Response:**
```json
{
  "message": "CV uploaded successfully",
  "cv": {
    "id": 1,
    "file_name": "resume.pdf",
    "file_size": 245678,
    "skills": ["Python", "JavaScript", "React"],
    "experience_years": 3,
    "education": "Bachelor's Degree",
    "summary": "Experienced developer...",
    "is_active": true,
    "created_at": "2024-03-12T10:00:00"
  }
}
```

---

### Get All CVs

**GET** `/api/cv/?user_id=1`

Get all CVs for a user.

**Response:**
```json
{
  "cvs": [
    {
      "id": 1,
      "file_name": "resume.pdf",
      "skills": ["Python", "JavaScript"],
      "experience_years": 3,
      "is_active": true,
      "created_at": "2024-03-12T10:00:00"
    }
  ],
  "total": 1
}
```

---

### Get CV by ID

**GET** `/api/cv/{cv_id}`

Get specific CV details.

**Response:**
```json
{
  "id": 1,
  "file_name": "resume.pdf",
  "skills": ["Python", "JavaScript"],
  "experience_years": 3,
  "education": "Bachelor's Degree",
  "summary": "Experienced developer...",
  "parsed_data": {...},
  "is_active": true
}
```

---

### Activate CV

**PUT** `/api/cv/{cv_id}/activate`

Set a CV as active for job matching.

**Response:**
```json
{
  "message": "CV activated successfully",
  "cv_id": 1
}
```

---

### Delete CV

**DELETE** `/api/cv/{cv_id}`

Delete a CV.

**Response:**
```json
{
  "message": "CV deleted successfully",
  "cv_id": 1
}
```

---

## Job Search

### Search Jobs

**GET** `/api/jobs/search`

Search for jobs with filters.

**Parameters:**
- `query` (optional): Search keywords
- `location` (optional): Location filter
- `job_type` (optional): Full-time, Part-time, Contract
- `cv_id` (optional): CV ID for matching
- `limit` (optional): Number of results (default: 20)

**Request:**
```
GET /api/jobs/search?query=python&location=remote&job_type=full-time&limit=20
```

**Response:**
```json
{
  "jobs": [
    {
      "id": 1,
      "title": "Python Developer",
      "company": "Tech Corp",
      "location": "Remote",
      "job_type": "Full-time",
      "salary_range": "$80k - $120k",
      "description": "We are looking for...",
      "linkedin_url": "https://linkedin.com/jobs/...",
      "match_score": 95.5,
      "is_saved": false,
      "is_applied": false,
      "created_at": "2024-03-12T10:00:00"
    }
  ],
  "total": 50
}
```

---

### Get Saved Jobs

**GET** `/api/jobs/saved`

Get all saved jobs.

**Response:**
```json
{
  "jobs": [...],
  "total": 5
}
```

---

### Save Job

**POST** `/api/jobs/{job_id}/save`

Save a job for later.

**Response:**
```json
{
  "message": "Job saved successfully",
  "job_id": 1
}
```

---

### Unsave Job

**DELETE** `/api/jobs/{job_id}/save`

Remove job from saved list.

**Response:**
```json
{
  "message": "Job unsaved successfully",
  "job_id": 1
}
```

---

### Mark as Applied

**POST** `/api/jobs/{job_id}/apply`

Mark a job as applied.

**Response:**
```json
{
  "message": "Job marked as applied",
  "job_id": 1
}
```

---

## Conversational Chat

### WebSocket Chat

**WS** `/api/chat/ws`

Real-time chat with AI assistant.

**Connect:**
```javascript
const ws = new WebSocket('ws://localhost:8000/api/chat/ws');
```

**Send Message:**
```json
{
  "message": "Find me remote Python jobs",
  "cv_id": 1
}
```

**Receive Response:**
```json
{
  "type": "message",
  "response": "I found 15 remote Python jobs matching your skills...",
  "status": "success"
}
```

**Response Types:**
- `typing`: `{ "type": "typing", "status": true }`
- `message`: `{ "type": "message", "response": "...", "status": "success" }`
- `error`: `{ "type": "error", "message": "..." }`

---

### REST Chat (Alternative)

**POST** `/api/chat/message`

Send a chat message via REST API.

**Request:**
```json
{
  "message": "Find me remote Python jobs",
  "cv_id": 1
}
```

**Response:**
```json
{
  "response": "I found 15 remote Python jobs...",
  "cv_id": 1
}
```

---

## Job Alerts

### Create Alert

**POST** `/api/alerts/create`

Create a new job alert.

**Request:**
```json
{
  "name": "Remote Python Jobs",
  "search_criteria": {
    "query": "Python Developer",
    "location": "Remote"
  },
  "frequency": "daily",
  "notification_email": "user@example.com",
  "user_id": 1
}
```

**Response:**
```json
{
  "message": "Job alert created successfully",
  "alert": {
    "id": 1,
    "name": "Remote Python Jobs",
    "frequency": "daily",
    "is_active": true
  }
}
```

---

### Get All Alerts

**GET** `/api/alerts/?user_id=1`

Get all alerts for a user.

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "name": "Remote Python Jobs",
      "search_criteria": {
        "query": "Python Developer",
        "location": "Remote"
      },
      "frequency": "daily",
      "is_active": true,
      "last_run": "2024-03-12T10:00:00",
      "last_job_count": 15,
      "created_at": "2024-03-12T10:00:00"
    }
  ],
  "total": 3
}
```

---

### Toggle Alert

**PUT** `/api/alerts/{alert_id}/toggle`

Activate or deactivate an alert.

**Response:**
```json
{
  "message": "Alert activated",
  "alert_id": 1,
  "is_active": true
}
```

---

### Update Alert

**PUT** `/api/alerts/{alert_id}/update`

Update alert settings.

**Request:**
```json
{
  "name": "Updated Alert Name",
  "frequency": "hourly",
  "search_criteria": {...}
}
```

**Response:**
```json
{
  "message": "Alert updated successfully",
  "alert_id": 1
}
```

---

### Delete Alert

**DELETE** `/api/alerts/{alert_id}`

Delete an alert.

**Response:**
```json
{
  "message": "Alert deleted successfully",
  "alert_id": 1
}
```

---

## Cover Letter

### Generate Cover Letter

**POST** `/api/cover-letter/generate`

Generate a cover letter using AI.

**Request:**
```json
{
  "job_description": "We are looking for a Python developer with 3+ years of experience...",
  "company_name": "Tech Corp",
  "job_title": "Python Developer",
  "cv_id": 1
}
```

**Response:**
```json
{
  "cover_letter": "Dear Hiring Manager,\n\nI am writing to express my interest...",
  "cv_id": 1,
  "company": "Tech Corp",
  "job_title": "Python Developer",
  "generated_at": "2024-03-12T10:00:00"
}
```

---

### Generate from Saved Job

**POST** `/api/cover-letter/generate-from-job`

Generate cover letter from a saved job.

**Parameters:**
- `job_id`: Saved job ID
- `cv_id`: CV ID

**Request:**
```
POST /api/cover-letter/generate-from-job?job_id=1&cv_id=1
```

**Response:**
```json
{
  "cover_letter": "Dear Hiring Manager,\n\n...",
  "job_id": 1,
  "cv_id": 1,
  "company": "Tech Corp",
  "title": "Python Developer"
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "detail": "Error message description"
}
```

**Common HTTP Status Codes:**
- `200 OK`: Success
- `400 Bad Request`: Invalid parameters
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

---

## Rate Limiting

Currently, no rate limiting is implemented. In production, consider adding:
- API key authentication
- Rate limiting per IP/user
- Request throttling for AI endpoints

---

## CORS

CORS is enabled for all origins in development. In production, configure allowed origins in `backend/core/config.py`:

```python
CORS_ORIGINS = [
    "http://localhost:3000",
    "https://yourdomain.com"
]
```

---

For more information, visit the interactive API docs at http://localhost:8000/docs
