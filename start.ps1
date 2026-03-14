# AI Employee - Startup Script for PowerShell
# Run this script in PowerShell to start the application

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   AI Employee - Starting Application  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navigate to project directory
$projectPath = "C:\Users\pakistan pakistan\OneDrive\Documents\GitHub\AI-Employee"
Write-Host "Project path: $projectPath" -ForegroundColor Yellow
Set-Location -LiteralPath $projectPath

# Check if .env file exists
if (Test-Path ".env") {
    Write-Host ".env file found" -ForegroundColor Green
} else {
    Write-Host "WARNING: .env file not found! Please create it with your Gemini API key." -ForegroundColor Red
}

# Check Docker status
Write-Host "Checking Docker status..." -ForegroundColor Yellow
try {
    docker --version | Out-Host
    Write-Host "Docker is running" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Start Docker Compose
Write-Host ""
Write-Host "Starting Docker containers..." -ForegroundColor Yellow
docker-compose up -d --build

# Wait for containers to start
Write-Host "Waiting for containers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Show container status
Write-Host ""
Write-Host "Container Status:" -ForegroundColor Cyan
docker ps -a --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Show access URLs
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Application URLs                    " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Frontend:  http://localhost:3000" -ForegroundColor Green
Write-Host "Backend:   http://localhost:8000" -ForegroundColor Green
Write-Host "API Docs:  http://localhost:8000/docs" -ForegroundColor Green
Write-Host "n8n:       http://localhost:5678" -ForegroundColor Green
Write-Host ""
Write-Host "To view logs: docker-compose logs -f" -ForegroundColor Yellow
Write-Host "To stop:      docker-compose down" -ForegroundColor Yellow
Write-Host ""
