#!/usr/bin/env pwsh
# Docker Commands for Neodis

param(
    [Parameter(Position = 0, Mandatory = $false)]
    [string]$Command = "help",
    
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]]$Args
)

function Show-Help {
    Write-Host "Neodis Docker Commands" -ForegroundColor Cyan
    Write-Host "=====================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Usage: .\docker.ps1 [command]" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor Green
    Write-Host "  build           - Build Docker images"
    Write-Host "  up              - Start all services"
    Write-Host "  down            - Stop all services"
    Write-Host "  logs            - View all logs (follow mode)"
    Write-Host "  logs-backend    - View backend logs"
    Write-Host "  logs-frontend   - View frontend logs"
    Write-Host "  logs-db         - View database logs"
    Write-Host "  shell           - Django shell"
    Write-Host "  migrate         - Run Django migrations"
    Write-Host "  superuser       - Create superuser"
    Write-Host "  collectstatic   - Collect static files"
    Write-Host "  ps              - Show running containers"
    Write-Host "  clean           - Stop containers and remove volumes"
    Write-Host "  rebuild         - Full rebuild and restart"
    Write-Host "  help            - Show this help message"
}

switch ($Command.ToLower()) {
    "build" {
        Write-Host "Building Docker images..." -ForegroundColor Cyan
        docker-compose build
    }
    "up" {
        Write-Host "Starting services..." -ForegroundColor Cyan
        docker-compose up
    }
    "down" {
        Write-Host "Stopping services..." -ForegroundColor Cyan
        docker-compose down
    }
    "logs" {
        Write-Host "Following logs..." -ForegroundColor Cyan
        docker-compose logs -f
    }
    "logs-backend" {
        Write-Host "Following backend logs..." -ForegroundColor Cyan
        docker-compose logs -f backend
    }
    "logs-frontend" {
        Write-Host "Following frontend logs..." -ForegroundColor Cyan
        docker-compose logs -f frontend
    }
    "logs-db" {
        Write-Host "Following database logs..." -ForegroundColor Cyan
        docker-compose logs -f db
    }
    "shell" {
        Write-Host "Opening Django shell..." -ForegroundColor Cyan
        docker-compose exec backend python manage.py shell
    }
    "migrate" {
        Write-Host "Running migrations..." -ForegroundColor Cyan
        docker-compose exec backend python manage.py migrate
    }
    "superuser" {
        Write-Host "Creating superuser..." -ForegroundColor Cyan
        docker-compose exec backend python manage.py createsuperuser
    }
    "collectstatic" {
        Write-Host "Collecting static files..." -ForegroundColor Cyan
        docker-compose exec backend python manage.py collectstatic --noinput
    }
    "ps" {
        Write-Host "Container status:" -ForegroundColor Cyan
        docker-compose ps
    }
    "clean" {
        Write-Host "Cleaning up volumes..." -ForegroundColor Cyan
        docker-compose down -v
    }
    "rebuild" {
        Write-Host "Rebuilding everything..." -ForegroundColor Yellow
        docker-compose down -v
        docker-compose build
        docker-compose up
    }
    "help" {
        Show-Help
    }
    default {
        Write-Host "Unknown command: $Command" -ForegroundColor Red
        Write-Host ""
        Show-Help
        exit 1
    }
}
