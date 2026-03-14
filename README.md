# AI Employee - AI-Powered Job Search Assistant

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)](https://www.docker.com/)
[![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)](https://www.python.org/)

**AI Employee** is an AI-powered job search and application assistant that automates the job hunting process. Upload your CV, and the system uses AI to parse it, find relevant jobs from LinkedIn, enable conversational job search, generate cover letters, and provide job alerts.

![AI Employee](https://img.shields.io/badge/status-ready-success)

---

## ✨ Features

- 📄 **CV Upload & AI Parsing** - Upload CV (PDF/DOCX/TXT), AI extracts skills, experience, education
- 🔍 **Job Search** - LinkedIn integration to find jobs matching CV skills
- 💬 **Conversational Mode** - Chat-based job search using natural language
- 🔔 **Job Alerts** - Scheduled notifications for new matching jobs
- ✉️ **Cover Letter Generation** - AI-generated personalized cover letters
- 🎯 **Smart Matching** - AI-powered job matching with match scores

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                        │
│                      http://localhost:3000                  │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND CONTAINER                       │
│  Next.js 14 + TypeScript + Material UI + shadcn/ui          │
│  Port: 3000                                                 │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼ (HTTP/WebSocket)
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND CONTAINER                        │
│  FastAPI + SQLModel + SQLite + APScheduler                  │
│  Port: 8000                                                 │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼ (Webhook)
┌─────────────────────────────────────────────────────────────┐
│                      n8n CONTAINER                          │
│  Workflow Automation + Google Gemini API                    │
│  Port: 5678                                                 │
└─────────────────────────────────────────────────────────────┘
                                │
                                ▼ (API)
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                        │
│  - Google Gemini API (AI parsing & generation)              │
│  - LinkedIn (job scraping via n8n)                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Docker Desktop** installed and running
- **Google Gemini API Key** (get from https://makersuite.google.com/app/apikey)

### Installation

```bash
# 1. Clone/navigate to project
cd AI-Employee

# 2. Copy environment template
cp .env.example .env

# 3. Edit .env and add your Gemini API key
# GEMINI_API_KEY=your_actual_api_key_here

# 4. Start all services
docker-compose up -d

# 5. View logs
docker-compose logs -f
```

### Access URLs

| Service | URL | Credentials |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | - |
| **Backend API** | http://localhost:8000 | - |
| **API Docs** | http://localhost:8000/docs | - |
| **n8n Editor** | http://localhost:5678 | admin / admin |

### n8n Workflow Setup

1. Open n8n Editor (http://localhost:5678)
2. Login with credentials (default: admin/admin)
3. Go to Workflows → Import from File
4. Import all 4 JSON files from `n8n-workflows/`
5. Activate all workflows

---

## 📁 Project Structure

```
AI-Employee/
├── docker-compose.yml              # Multi-container orchestration
├── .env.example                    # Environment template
├── backend/                        # FastAPI Backend
│   ├── Dockerfile
│   ├── main.py                     # FastAPI entry point
│   ├── requirements.txt
│   ├── core/                       # Config, database
│   ├── models/                     # SQLModel models
│   ├── api/routes/                 # API endpoints
│   └── services/                   # Business logic
├── frontend/                       # Next.js Frontend
│   ├── Dockerfile
│   ├── package.json
│   ├── app/                        # Next.js pages
│   ├── components/                 # React components
│   └── theme/                      # Material UI theme
├── n8n-workflows/                  # n8n Workflow JSONs
│   ├── cv-processing.json
│   ├── job-search.json
│   ├── job-alerts.json
│   └── cover-letter.json
└── assets/                         # Static assets
    └── logo.svg
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 + TypeScript + Material UI |
| **Backend** | FastAPI (Python 3.11) + SQLModel |
| **Database** | SQLite |
| **Container** | Docker Compose |
| **Workflow** | n8n |
| **AI/LLM** | Google Gemini API |
| **Real-time** | WebSocket |

---

## 📡 API Endpoints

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

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| WS | `/api/chat/ws` | WebSocket chat |
| POST | `/api/chat/message` | REST chat |

### Job Alerts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/alerts/create` | Create alert |
| GET | `/api/alerts/` | Get all alerts |
| PUT | `/api/alerts/{alert_id}/toggle` | Toggle active |
| DELETE | `/api/alerts/{alert_id}` | Delete alert |

### Cover Letter
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/cover-letter/generate` | Generate cover letter |
| POST | `/api/cover-letter/generate-from-job` | Generate from saved job |

---

## 🔧 Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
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

# Clean up everything (including volumes)
docker-compose down -v
```

---

## ⚙️ Environment Variables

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

## 🐛 Troubleshooting

### Container won't start
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs n8n

# Restart specific service
docker-compose restart backend
```

### n8n workflows not triggering
- Ensure n8n workflows are activated (toggle switch in n8n editor)
- Check webhook URLs match `http://n8n:5678/webhook/{workflow-name}`
- Verify Gemini API key is set in `.env`

### Database errors
```bash
# Reset database
docker-compose exec backend rm /app/data/ai_employee.db
docker-compose restart backend
```

---

## 📝 Development Conventions

### Backend (Python/FastAPI)
- Type hints for all functions
- Docstrings for all endpoints
- HTTPException with appropriate status codes
- Pydantic models for validation

### Frontend (Next.js/TypeScript)
- Strict TypeScript, no `any` types
- Functional components with hooks
- Tailwind CSS + Material UI
- PascalCase for components

---

## 🔮 Future Enhancements

- [ ] Multi-user authentication (OAuth/JWT)
- [ ] PostgreSQL for production database
- [ ] Email notifications for job alerts
- [ ] Resume builder
- [ ] Interview preparation AI
- [ ] Salary negotiation assistant
- [ ] Application tracking dashboard
- [ ] Browser extension for one-click apply

---

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [n8n](https://n8n.io/)
- [Google Gemini](https://gemini.google.com/)
- [Material UI](https://mui.com/)

---

**Built with ❤️ using AI Employee**
