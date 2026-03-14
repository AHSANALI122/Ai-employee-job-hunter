# AI Employee - Project Context

## Project Overview

**AI Employee** is an AI-powered job search and application assistant that automates the job hunting process. Users upload their CV, and the system uses AI to parse it, find relevant jobs from LinkedIn, enable conversational job search, generate cover letters, and provide job alerts.

### Core Features

1. **CV Upload & AI Parsing** - Upload CV (PDF/DOCX/TXT), AI extracts skills, experience, education
2. **Job Search** - LinkedIn integration to find jobs matching CV skills
3. **Conversational Mode** - Chat-based job search using natural language
4. **Job Alerts** - Scheduled notifications for new matching jobs
5. **Cover Letter Generation** - AI-generated personalized cover letters

---

## Complete Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend Framework** | Next.js 14 (App Router) | 14.x |
| **Frontend Language** | TypeScript | 5.x |
| **UI Library** | Material UI | 5.x |
| **UI Components** | shadcn/ui | Latest |
| **Styling** | Tailwind CSS | 3.x |
| **Animations** | Framer Motion | 10.x |
| **HTTP Client** | Axios | 1.x |
| **File Upload** | React Dropzone | 14.x |
| **Backend Framework** | FastAPI | 0.109.x |
| **Backend Language** | Python | 3.11 |
| **ORM** | SQLModel | 0.0.14 |
| **Database** | SQLite | Built-in |
| **Container** | Docker Compose | 3.8 |
| **Workflow** | n8n | Latest |
| **AI/LLM** | Google Gemini | API |
| **Real-time** | WebSocket | Native |
| **Scheduler** | APScheduler | 3.10.x |
| **HTTP Client** | HTTPX | 0.26.x |

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                      http://localhost:3000                       │
└──────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                    FRONTEND CONTAINER                            │
│  Next.js 14 + TypeScript + Material UI + shadcn/ui + Tailwind    │
│  Port: 3000                                                      │
└──────────────────────────────────────────────────────────────────┘
                                │
                                ▼ (HTTP/WebSocket)
┌──────────────────────────────────────────────────────────────────┐
│                    BACKEND CONTAINER                             │
│  FastAPI + SQLModel + SQLite + APScheduler + HTTPX               │
│  Port: 8000                                                      │
└──────────────────────────────────────────────────────────────────┘
                                │
                                ▼ (Webhook)
┌──────────────────────────────────────────────────────────────────┐
│                      n8n CONTAINER                               │
│  Workflow Automation + Google Gemini API Integration             │
│  Port: 5678                                                      │
└──────────────────────────────────────────────────────────────────┘
                                │
                                ▼ (API)
┌──────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  - Google Gemini API (AI parsing & generation)                   │
│  - LinkedIn (job scraping via n8n)                               │
└──────────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
AI-Employee/
├── docker-compose.yml              # Multi-container orchestration
├── .env.example                    # Environment template
├── .dockerignore                   # Docker build ignore
├── README.md                       # Project documentation
├── QWEN.md                         # This file - AI context
│
├── backend/                        # FastAPI Backend
│   ├── Dockerfile                  # Python container config
│   ├── main.py                     # FastAPI entry point
│   ├── requirements.txt            # Python dependencies
│   ├── core/
│   │   ├── config.py               # Environment settings
│   │   └── database.py             # SQLModel session management
│   ├── models/
│   │   ├── cv.py                   # CV database model
│   │   ├── job.py                  # Job database model
│   │   ├── alert.py                # Alert database model
│   │   └── user.py                 # User database model
│   ├── api/
│   │   ├── routes/
│   │   │   ├── cv.py               # CV upload/parse endpoints
│   │   │   ├── chat.py             # WebSocket chat endpoints
│   │   │   ├── jobs.py             # Job search endpoints
│   │   │   ├── alerts.py           # Job alerts endpoints
│   │   │   └── cover_letter.py     # Cover letter generation
│   │   └── websocket.py            # WebSocket handler
│   ├── services/
│   │   ├── n8n_client.py           # n8n webhook HTTP client
│   │   └── scheduler.py            # APScheduler for alerts
│   └── uploads/
│       └── cvs/                    # Uploaded CV files
│
├── frontend/                       # Next.js Frontend
│   ├── Dockerfile                  # Node.js container config
│   ├── package.json                # Node dependencies
│   ├── next.config.js              # Next.js configuration
│   ├── tailwind.config.js          # Tailwind CSS config
│   ├── app/
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Landing page (CV upload)
│   │   ├── jobs/
│   │   │   └── page.tsx            # Job listings page
│   │   ├── chat/
│   │   │   └── page.tsx            # Conversational search
│   │   ├── alerts/
│   │   │   └── page.tsx            # Alert management
│   │   └── cover-letter/
│   │       └── page.tsx            # Cover letter generator
│   ├── components/
│   │   ├── ui/                     # shadcn/ui components
│   │   ├── Logo.tsx                # AI + Briefcase logo
│   │   ├── CVUpload.tsx            # Drag & drop upload
│   │   ├── ChatInterface.tsx       # Real-time chat UI
│   │   ├── JobCard.tsx             # Job display card
│   │   ├── JobList.tsx             # Job listings grid
│   │   ├── AlertForm.tsx           # Create/edit alerts
│   │   └── CoverLetterGenerator.tsx
│   ├── theme/
│   │   └── theme.ts                # Material UI theme
│   └── public/
│       └── logo.svg                # Logo file
│
├── n8n-workflows/                  # n8n Workflow JSONs
│   ├── cv-processing.json          # CV parsing workflow
│   ├── job-search.json             # LinkedIn job search
│   ├── job-alerts.json             # Scheduled alerts
│   └── cover-letter.json           # Cover letter generation
│
└── assets/                         # Static assets
    └── logo.svg                    # AI Employee logo (AI + Briefcase)
```

---

## Building and Running

### Prerequisites

- **Docker Desktop** installed and running
- **Google Gemini API Key** (get from https://makersuite.google.com/app/apikey)

### Quick Start

```bash
# 1. Clone/navigate to project
cd AI-Employee

# 2. Copy environment template
copy .env.example .env

# 3. Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_actual_api_key_here

# 4. Start all services
docker-compose up -d

# 5. View logs
docker-compose logs -f

# 6. Stop all services
docker-compose down
```

### Access URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:8000 | - |
| API Docs (Swagger) | http://localhost:8000/docs | - |
| n8n Editor | http://localhost:5678 | admin / admin |

### n8n Workflow Setup

1. Open n8n Editor (http://localhost:5678)
2. Login with credentials (default: admin/admin)
3. Go to Workflows → Import from File
4. Import all 4 JSON files from `n8n-workflows/`
5. Activate all workflows

---

## API Endpoints

### CV Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/cv/upload` | Upload and parse CV |
| GET | `/api/cv/` | Get all user CVs |
| GET | `/api/cv/{cv_id}` | Get specific CV |
| PUT | `/api/cv/{cv_id}/activate` | Activate a CV |
| DELETE | `/api/cv/{cv_id}` | Delete a CV |

### Job Search
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs/search` | Search jobs |
| GET | `/api/jobs/saved` | Get saved jobs |
| POST | `/api/jobs/{job_id}/save` | Save a job |
| DELETE | `/api/jobs/{job_id}/save` | Unsave a job |
| POST | `/api/jobs/{job_id}/apply` | Mark as applied |

### Chat (Conversational AI)
| Method | Endpoint | Description |
|--------|----------|-------------|
| WS | `/api/chat/ws` | WebSocket chat |
| POST | `/api/chat/message` | REST chat (alternative) |

### Job Alerts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/alerts/create` | Create alert |
| GET | `/api/alerts/` | Get all alerts |
| PUT | `/api/alerts/{alert_id}/toggle` | Toggle active |
| PUT | `/api/alerts/{alert_id}/update` | Update settings |
| DELETE | `/api/alerts/{alert_id}` | Delete alert |

### Cover Letter
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/cover-letter/generate` | Generate cover letter |
| POST | `/api/cover-letter/generate-from-job` | Generate from saved job |

---

## Database Models

### CV Model
```python
class CV(SQLModel, table=True):
    id: int (primary key)
    user_id: int (foreign key)
    file_path: str
    file_name: str
    file_size: int
    parsed_data: JSON
    skills: List[str]
    experience_years: int
    education: str
    summary: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
```

### Job Model
```python
class Job(SQLModel, table=True):
    id: int (primary key)
    title: str
    company: str
    location: str
    job_type: str
    salary_range: str
    description: str
    linkedin_url: str
    match_score: float
    cv_id: int (foreign key)
    is_saved: bool
    is_applied: bool
    metadata: JSON
    created_at: datetime
```

### Alert Model
```python
class Alert(SQLModel, table=True):
    id: int (primary key)
    user_id: int (foreign key)
    name: str
    search_criteria: JSON
    frequency: str (hourly/daily/weekly)
    is_active: bool
    last_run: datetime
    last_job_count: int
    created_at: datetime
```

---

## n8n Workflows

### 1. CV Processing (`cv-processing.json`)
- **Trigger**: Webhook from FastAPI
- **Steps**: Receive file → Extract text → Gemini AI parse → Return structured data
- **Output**: `{skills, experience_years, education, summary}`

### 2. Job Search (`job-search.json`)
- **Trigger**: Webhook with search params
- **Steps**: Receive query → LinkedIn scrape → Filter by skills → Rank by match
- **Output**: `[{title, company, location, salary, url, match_score}]`

### 3. Job Alerts (`job-alerts.json`)
- **Trigger**: Cron schedule (hourly/daily)
- **Steps**: Get active alerts → Search jobs → Match CVs → Send notifications
- **Output**: Notification with new jobs

### 4. Cover Letter (`cover-letter.json`)
- **Trigger**: Webhook with CV + job description
- **Steps**: Receive data → Gemini generate → Format letter
- **Output**: Personalized cover letter text

---

## Design System

### Color Scheme

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Blue | `#2563EB` | Buttons, links, active states |
| Primary Dark | `#1E40AF` | Hover states |
| Primary Light | `#DBEAFE` | Backgrounds |
| Background | `#F8FAFC` | App background |
| Surface | `#FFFFFF` | Cards, panels |
| Text Primary | `#1E293B` | Headings |
| Text Secondary | `#64748B` | Subtitles |
| Success Green | `#10B981` | Match scores |
| Warning Amber | `#F59E0B` | Alerts |
| Error Red | `#EF4444` | Errors |

### Logo

- **Design**: AI + Briefcase icon (Option 1)
- **Text**: "AI Employee"
- **Font**: Inter or Poppins
- **Colors**: Primary Blue + Slate Dark
- **Formats**: SVG (vector), PNG (transparent)

---

## Environment Variables

```env
# Required
GEMINI_API_KEY=your_gemini_api_key_here

# Optional (with defaults)
N8N_BASIC_AUTH_PASSWORD=admin
BACKEND_PORT=8000
FRONTEND_PORT=3000
N8N_PORT=5678
```

---

## Development Conventions

### Backend (Python/FastAPI)
- **Type Hints**: Use Python type hints for all functions
- **Docstrings**: Include docstrings for all endpoints
- **Error Handling**: Use HTTPException with appropriate status codes
- **Validation**: Use Pydantic models for request/response validation

### Frontend (Next.js/TypeScript)
- **TypeScript**: Strict mode, no `any` types
- **Components**: Functional components with hooks
- **Styling**: Tailwind CSS utilities + Material UI components
- **File Naming**: PascalCase for components, camelCase for utilities

### Git
- **Commits**: Descriptive commit messages
- **Branches**: Feature branches for new functionality

---

## Testing Practices

### Backend Testing
```bash
# Run pytest (when tests are added)
docker-compose exec backend pytest
```

### Frontend Testing
```bash
# Run Jest (when tests are added)
docker-compose exec frontend npm test
```

---

## Troubleshooting

### Common Issues

**Container won't start:**
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs n8n

# Restart specific service
docker-compose restart backend

# Rebuild containers
docker-compose up -d --build
```

**n8n workflows not triggering:**
- Ensure n8n workflows are activated (toggle switch in n8n editor)
- Check webhook URLs match `http://n8n:5678/webhook/{workflow-name}`
- Verify Gemini API key is set in `.env`

**Database errors:**
```bash
# Reset database
docker-compose exec backend rm /app/data/ai_employee.db
docker-compose restart backend
```

---

## Future Enhancements

- [ ] Multi-user authentication (OAuth/JWT)
- [ ] PostgreSQL for production database
- [ ] Email notifications for job alerts
- [ ] Resume builder
- [ ] Interview preparation AI
- [ ] Salary negotiation assistant
- [ ] Application tracking dashboard
- [ ] Browser extension for one-click apply

---

## Key Files Summary

| File | Purpose |
|------|---------|
| `docker-compose.yml` | Container orchestration |
| `backend/main.py` | FastAPI application |
| `backend/models/*.py` | Database models |
| `backend/api/routes/*.py` | API endpoints |
| `frontend/app/page.tsx` | Landing page |
| `frontend/components/*.tsx` | React components |
| `n8n-workflows/*.json` | Workflow definitions |
| `.env.example` | Environment template |

---

## Quick Reference Commands

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend

# Restart a service
docker-compose restart n8n

# Rebuild containers
docker-compose up -d --build

# Access backend shell
docker-compose exec backend bash

# Access frontend shell
docker-compose exec frontend sh

# Access n8n shell
docker-compose exec n8n sh

# Database backup
docker-compose exec backend cp /app/data/ai_employee.db ./backup.db

# Clean up everything (including volumes)
docker-compose down -v
```
