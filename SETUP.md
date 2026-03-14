# AI Employee - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Docker Desktop** (latest version)
- **Git** (for cloning the repository)
- **Text Editor** (VS Code recommended)

## Quick Start

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd AI-Employee
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
copy .env.example .env
```

Edit `.env` and add your API keys:

```env
# Google Gemini API Key (REQUIRED)
GEMINI_API_KEY=your_gemini_api_key_here

# n8n Basic Auth Password
N8N_BASIC_AUTH_PASSWORD=admin123
```

**Get your Gemini API key:**
1. Go to https://makersuite.google.com/app/apikey
2. Create an API key
3. Copy it to your `.env` file

### 3. Start the Application

#### Windows (PowerShell):
```powershell
.\start.ps1
```

#### Windows (Batch):
```batch
start.bat
```

#### Manual Start:
```bash
docker-compose up -d
```

### 4. Access the Application

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:8000 | - |
| API Docs | http://localhost:8000/docs | - |
| n8n Editor | http://localhost:5678 | admin / admin |

### 5. Setup n8n Workflows

1. Open **n8n Editor** (http://localhost:5678)
2. Login with credentials (default: admin / admin)
3. Go to **Workflows** → **Import from File**
4. Import all JSON files from `n8n-workflows/` folder:
   - `cv-processing.json`
   - `job-search.json`
   - `job-alerts.json`
   - `cover-letter.json`
5. **Activate** all workflows (toggle switch in top-right)

### 6. Verify Installation

1. Open http://localhost:3000
2. Upload your CV
3. Check if CV parsing works
4. Try generating a cover letter

## Troubleshooting

### Container Won't Start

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

### CV Parsing Not Working

1. Check your Gemini API key in `.env`
2. Verify API key is valid: https://makersuite.google.com/app/apikey
3. Restart backend: `docker-compose restart backend`
4. Check logs: `docker-compose logs backend`

### Database Errors

```bash
# Reset database (WARNING: deletes all data)
docker-compose exec backend rm /app/data/ai_employee.db
docker-compose restart backend
```

### Port Already in Use

Edit `docker-compose.yml` and change ports:

```yaml
ports:
  - "3001:3000"  # Change 3000 to 3001
  - "8001:8000"  # Change 8000 to 8001
  - "5679:5678"  # Change 5678 to 5679
```

## Development

### Backend Development

```bash
# Access backend container
docker-compose exec backend bash

# Run tests (when available)
pytest

# View logs
docker-compose logs -f backend
```

### Frontend Development

```bash
# Access frontend container
docker-compose exec frontend sh

# Install dependencies
npm install

# Run dev server (already running via docker)
npm run dev

# Build for production
npm run build
```

## Stopping the Application

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (WARNING: deletes all data)
docker-compose down -v
```

## Useful Commands

```bash
# View all running containers
docker-compose ps

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart n8n

# Rebuild containers
docker-compose up -d --build

# Access backend shell
docker-compose exec backend bash

# Access frontend shell
docker-compose exec frontend sh
```

## Next Steps

- [ ] Upload your CV
- [ ] Browse job listings
- [ ] Try conversational job search
- [ ] Set up job alerts
- [ ] Generate cover letters

For more information, see:
- [README.md](README.md) - Project overview
- [FEATURES.md](FEATURES.md) - Feature documentation
- [API.md](API.md) - API documentation
