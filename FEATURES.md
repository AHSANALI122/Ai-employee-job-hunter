# AI Employee - Features Documentation

## Table of Contents

1. [CV Upload & AI Parsing](#cv-upload--ai-parsing)
2. [Job Search](#job-search)
3. [Conversational AI Chat](#conversational-ai-chat)
4. [Job Alerts](#job-alerts)
5. [Cover Letter Generation](#cover-letter-generation)
6. [Light/Dark Theme](#lightdark-theme)
7. [Responsive Navigation](#responsive-navigation)

---

## CV Upload & AI Parsing

### Overview
Upload your CV in PDF, DOCX, or TXT format and let AI automatically parse and extract relevant information.

### Features
- **Supported Formats**: PDF, DOCX, TXT
- **Maximum File Size**: 10MB
- **AI Parsing**: Google Gemini AI extracts:
  - Skills (technical & soft)
  - Years of experience
  - Education level
  - Professional summary
  - Work history
  - Certifications

### How to Use
1. Go to the home page (http://localhost:3000)
2. Drag & drop your CV or click to upload
3. Wait for AI parsing (5-10 seconds)
4. Review parsed data
5. Activate the CV for job matching

### API Endpoint
```
POST /api/cv/upload
Content-Type: multipart/form-data

Parameters:
- file: CV file (PDF/DOCX/TXT)
- user_id: User ID (default: 1)

Response:
{
  "message": "CV uploaded successfully",
  "cv": {
    "id": 1,
    "file_name": "resume.pdf",
    "skills": ["Python", "JavaScript"],
    "experience_years": 3,
    "education": "Bachelor's Degree",
    "is_active": true
  }
}
```

### Troubleshooting
- **Parsing fails**: Check Gemini API key in `.env`
- **Wrong skills extracted**: Re-upload CV or edit manually
- **File too large**: Compress PDF or use TXT format

---

## Job Search

### Overview
Search and browse job listings with AI-powered matching based on your CV skills.

### Features
- **Keyword Search**: Search by job title, skills, or company
- **Location Filter**: Filter by location or remote
- **Job Type Filter**: Full-time, Part-time, Contract, Internship
- **AI Matching**: Jobs ranked by match score with your CV
- **Save Jobs**: Bookmark interesting positions
- **Track Applications**: Mark jobs as applied

### How to Use
1. Go to Jobs page (http://localhost:3000/jobs)
2. Enter search keywords (optional)
3. Select location and job type filters
4. Click "Search"
5. Browse results and save interesting jobs

### API Endpoint
```
GET /api/jobs/search?query=python&location=remote&job_type=full-time

Response:
{
  "jobs": [
    {
      "id": 1,
      "title": "Python Developer",
      "company": "Tech Corp",
      "location": "Remote",
      "job_type": "Full-time",
      "salary_range": "$80k - $120k",
      "description": "...",
      "match_score": 95,
      "is_saved": false
    }
  ],
  "total": 50
}
```

---

## Conversational AI Chat

### Overview
Chat with AI to find jobs using natural language. Ask questions about job search, careers, or get advice.

### Features
- **Natural Language**: Use everyday language to search
- **Context Aware**: AI remembers conversation history
- **CV Integration**: Responses based on your CV
- **Real-time**: Instant responses via WebSocket
- **Suggestions**: Pre-built questions for quick start

### How to Use
1. Go to Chat page (http://localhost:3000/chat)
2. Type your question or click a suggestion
3. AI responds with helpful answers
4. Continue conversation naturally

### Example Queries
- "Find me remote software engineer jobs"
- "What skills are most in demand?"
- "Show jobs matching my CV"
- "Help me write a cover letter"
- "Career advice for junior developers"

### API Endpoint
```
WS /api/chat/ws

Message Format:
{
  "message": "Find remote python jobs",
  "cv_id": 1
}

Response:
{
  "type": "message",
  "response": "I found 15 remote Python jobs...",
  "status": "success"
}
```

---

## Job Alerts

### Overview
Create automated job alerts to get notified when new matching jobs are posted.

### Features
- **Custom Criteria**: Set specific search parameters
- **Frequency Options**: Hourly, Daily, Weekly
- **Email Notifications**: Get alerts via email (when configured)
- **Active/Inactive**: Toggle alerts on/off
- **Run History**: See when alert last ran and jobs found

### How to Use
1. Go to Alerts page (http://localhost:3000/alerts)
2. Click "Create Alert"
3. Enter alert name and search criteria
4. Select frequency (hourly/daily/weekly)
5. Save alert
6. Toggle on/off as needed

### API Endpoint
```
POST /api/alerts/create

Request Body:
{
  "name": "Remote Python Jobs",
  "search_criteria": {
    "query": "Python Developer",
    "location": "Remote"
  },
  "frequency": "daily",
  "user_id": 1
}

Response:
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

## Cover Letter Generation

### Overview
Generate personalized cover letters using AI based on your CV and job description.

### Features
- **CV Integration**: Uses your actual CV skills and experience
- **Job Description**: Tailors letter to specific job
- **Company Personalization**: Include company name and role
- **Professional Tone**: AI-generated professional content
- **Copy & Download**: Export as text file

### How to Use
1. Go to Cover Letter page (http://localhost:3000/cover-letter)
2. Select your CV from dropdown
3. Enter company name and job title
4. Paste job description
5. Click "Generate Cover Letter"
6. Review, copy, or download

### Important Notes
- **Uses ACTUAL CV Data**: Only mentions skills from your CV
- **No Hallucination**: AI won't invent skills you don't have
- **Generic if No Skills**: If CV has no skills, generates generic letter

### API Endpoint
```
POST /api/cover-letter/generate

Request Body:
{
  "job_description": "We are looking for a Python developer...",
  "company_name": "Tech Corp",
  "job_title": "Python Developer",
  "cv_id": 1
}

Response:
{
  "cover_letter": "Dear Hiring Manager,\n\nI am writing to express...",
  "cv_id": 1,
  "company": "Tech Corp",
  "job_title": "Python Developer"
}
```

---

## Light/Dark Theme

### Overview
Toggle between light and dark mode for comfortable viewing in any environment.

### Features
- **System Preference**: Auto-detects OS theme setting
- **Manual Toggle**: Click sun/moon icon in navigation
- **Persistent**: Saves preference in localStorage
- **Smooth Transition**: Animated theme switching
- **All Pages**: Works on every page

### How to Use
1. Look for the **sun/moon icon** in top-right navigation
2. Click to toggle between light and dark mode
3. Preference is saved automatically

### Technical Details
- Uses Material UI theme system
- Theme stored in localStorage
- CSS transitions for smooth switching
- Accessible color contrast in both modes

---

## Responsive Navigation

### Overview
Global navigation bar that works on all devices and screen sizes.

### Features
- **Sticky Header**: Always visible when scrolling
- **Mobile Menu**: Hamburger menu for small screens
- **Active Page Indicator**: Shows current page
- **Quick Navigation**: One-click access to all pages
- **Theme Toggle**: Built-in light/dark mode switch

### Navigation Items
- **Home**: CV upload and project overview
- **Jobs**: Job search and listings
- **Chat**: Conversational AI chat
- **Alerts**: Job alert management
- **Cover Letter**: AI cover letter generator

### Responsive Behavior
- **Desktop (>960px)**: Full navigation with icons
- **Mobile (<960px)**: Hamburger menu drawer
- **Touch Optimized**: Larger tap targets for mobile

---

## Support & Feedback

If you encounter any issues or have suggestions:

1. Check [SETUP.md](SETUP.md) for troubleshooting
2. Review API logs: `docker-compose logs backend`
3. Check frontend logs: `docker-compose logs frontend`
4. Report bugs on GitHub (when available)

---

**Enjoy using AI Employee for your job search!** 🚀
