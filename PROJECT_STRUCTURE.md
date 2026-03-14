# AI Employee - Project Structure

```
AI-Employee/
├── 📄 .gitignore                    # Git ignore rules (NEW)
├── 📄 .dockerignore                 # Docker ignore rules
├── 📄 docker-compose.yml            # Docker orchestration
├── 📄 .env                          # Environment variables (DO NOT COMMIT)
├── 📄 .env.example                  # Environment template
├── 📄 start.bat                     # Windows batch starter
├── 📄 start.ps1                     # PowerShell starter
│
├── 📁 assets/                       # Static assets
│   └── logo.svg                     # Project logo
│
├── 📁 backend/                      # FastAPI Backend
│   ├── 📄 Dockerfile                # Backend container config
│   ├── 📄 main.py                   # FastAPI entry point
│   ├── 📄 requirements.txt          # Python dependencies
│   │
│   ├── 📁 core/                     # Core modules
│   │   ├── config.py                # Environment settings
│   │   └── database.py              # Database session
│   │
│   ├── 📁 models/                   # Database models
│   │   ├── cv.py                    # CV model
│   │   ├── job.py                   # Job model
│   │   ├── alert.py                 # Alert model
│   │   └── user.py                  # User model
│   │
│   ├── 📁 api/                      # API layer
│   │   ├── __init__.py
│   │   └── routes/                  # API endpoints
│   │       ├── cv.py                # CV endpoints
│   │       ├── jobs.py              # Jobs endpoints
│   │       ├── chat.py              # Chat endpoints
│   │       ├── alerts.py            # Alerts endpoints
│   │       └── cover_letter.py      # Cover letter endpoints
│   │
│   ├── 📁 services/                 # Business logic
│   │   ├── n8n_client.py            # n8n webhook client
│   │   └── scheduler.py             # APScheduler for alerts
│   │
│   ├── 📁 data/                     # Database files (IGNORED)
│   │   └── ai_employee.db           # SQLite database
│   │
│   └── 📁 uploads/                  # Uploaded files (IGNORED)
│       └── cvs/                     # CV uploads
│
├── 📁 frontend/                     # Next.js Frontend
│   ├── 📄 Dockerfile                # Frontend container config
│   ├── 📄 package.json              # Node dependencies
│   ├── 📄 next.config.js            # Next.js configuration
│   ├── 📄 tailwind.config.js        # Tailwind CSS config
│   ├── 📄 tsconfig.json             # TypeScript config
│   │
│   ├── 📁 app/                      # Next.js App Router
│   │   ├── layout.tsx               # Root layout (with Navbar)
│   │   ├── page.tsx                 # Home page (CV upload)
│   │   ├── globals.css              # Global styles
│   │   │
│   │   ├── 📁 jobs/                 # Jobs page
│   │   │   └── page.tsx
│   │   │
│   │   ├── 📁 chat/                 # Chat page
│   │   │   └── page.tsx
│   │   │
│   │   ├── 📁 alerts/               # Alerts page
│   │   │   └── page.tsx
│   │   │
│   │   └── 📁 cover-letter/         # Cover letter page
│   │       └── page.tsx
│   │
│   ├── 📁 components/               # React components
│   │   ├── NavigationBar.tsx        # Global navigation
│   │   ├── ThemeToggle.tsx          # Light/Dark toggle
│   │   ├── Logo.tsx                 # Logo component
│   │   ├── ChatInterface.tsx        # Chat UI
│   │   ├── CVUpload.tsx             # CV upload UI
│   │   ├── JobCard.tsx              # Job card component
│   │   └── JobList.tsx              # Job list component
│   │
│   ├── 📁 theme/                    # Theme configuration
│   │   ├── theme.ts                 # MUI theme (light/dark)
│   │   └── ThemeContext.tsx         # Theme context provider
│   │
│   ├── 📁 lib/                      # Utilities
│   │   ├── api.ts                   # API client
│   │   └── types.ts                 # TypeScript types
│   │
│   └── 📁 public/                   # Static files
│       └── logo.svg
│
├── 📁 n8n-workflows/                # n8n Workflow JSONs
│   ├── cv-processing.json           # CV parsing workflow
│   ├── job-search.json              # LinkedIn job search
│   ├── job-alerts.json              # Scheduled alerts
│   └── cover-letter.json            # Cover letter generation
│
└── 📄 Documentation (NEW)
    ├── README.md                    # Project overview
    ├── SETUP.md                     # Setup instructions
    ├── FEATURES.md                  # Feature documentation
    ├── API.md                       # API documentation
    ├── PROJECT_STRUCTURE.md         # This file
    └── QWEN.md                      # AI context (existing)
```

---

## Key Files Explained

### Configuration Files

| File | Purpose | Commit to Git? |
|------|---------|----------------|
| `.gitignore` | Git ignore rules | ✅ Yes |
| `.dockerignore` | Docker ignore rules | ✅ Yes |
| `docker-compose.yml` | Container orchestration | ✅ Yes |
| `.env` | Environment variables | ❌ NO |
| `.env.example` | Environment template | ✅ Yes |

### Backend Files

| File | Purpose |
|------|---------|
| `main.py` | FastAPI application entry |
| `requirements.txt` | Python dependencies |
| `core/config.py` | Settings from .env |
| `core/database.py` | SQLModel session management |
| `models/*.py` | Database schema |
| `api/routes/*.py` | API endpoints |

### Frontend Files

| File | Purpose |
|------|---------|
| `app/layout.tsx` | Root layout with navigation |
| `app/page.tsx` | Home page |
| `components/NavigationBar.tsx` | Global navigation |
| `components/ThemeToggle.tsx` | Theme switcher |
| `theme/theme.ts` | MUI theme config |
| `lib/api.ts` | API client |

---

## What NOT to Commit to Git

### ❌ Never Commit These:

```
.env                          # Contains API keys
backend/data/*.db             # Database files
backend/uploads/*             # User uploaded files
frontend/node_modules/        # Dependencies
__pycache__/                  # Python cache
*.log                         # Log files
```

### ✅ Safe to Commit:

```
.env.example                  # Template without secrets
*.md                          # Documentation
*.py, *.ts, *.tsx             # Source code
*.json                        # Configuration
*.svg, *.png                  # Assets
Dockerfile, docker-compose.yml
```

---

## Documentation Files

| File | Description |
|------|-------------|
| `README.md` | Project overview, features, quick start |
| `SETUP.md` | Detailed setup instructions |
| `FEATURES.md` | Feature documentation with examples |
| `API.md` | Complete API reference |
| `PROJECT_STRUCTURE.md` | This file - project organization |
| `QWEN.md` | AI assistant context |

---

## Next Steps

1. ✅ Review `.gitignore` - ensures sensitive files aren't committed
2. ✅ Read `SETUP.md` - follow setup instructions
3. ✅ Check `FEATURES.md` - understand all features
4. ✅ Review `API.md` - API endpoint reference

---

**Happy Coding!** 🚀
