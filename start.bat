@echo off
cd /d "%~dp0"
echo Starting AI Employee with Docker Compose...
docker-compose up -d --build
echo.
echo Checking container status...
docker ps -a
echo.
echo To view logs, run: docker-compose logs -f
echo To stop, run: docker-compose down
pause
