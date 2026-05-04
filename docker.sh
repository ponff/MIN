#!/bin/bash

# Docker Commands for Neodis

COMMAND="${1:-help}"

show_help() {
    cat << EOF
Neodis Docker Commands
======================

Usage: ./docker.sh [command]

Commands:
  build           - Build Docker images
  up              - Start all services
  down            - Stop all services
  logs            - View all logs (follow mode)
  logs-backend    - View backend logs
  logs-frontend   - View frontend logs
  logs-db         - View database logs
  shell           - Django shell
  migrate         - Run Django migrations
  superuser       - Create superuser
  collectstatic   - Collect static files
  ps              - Show running containers
  clean           - Stop containers and remove volumes
  rebuild         - Full rebuild and restart
  help            - Show this help message

EOF
}

case $COMMAND in
    build)
        echo "Building Docker images..."
        docker-compose build
        ;;
    up)
        echo "Starting services..."
        docker-compose up
        ;;
    down)
        echo "Stopping services..."
        docker-compose down
        ;;
    logs)
        echo "Following logs..."
        docker-compose logs -f
        ;;
    logs-backend)
        echo "Following backend logs..."
        docker-compose logs -f backend
        ;;
    logs-frontend)
        echo "Following frontend logs..."
        docker-compose logs -f frontend
        ;;
    logs-db)
        echo "Following database logs..."
        docker-compose logs -f db
        ;;
    shell)
        echo "Opening Django shell..."
        docker-compose exec backend python manage.py shell
        ;;
    migrate)
        echo "Running migrations..."
        docker-compose exec backend python manage.py migrate
        ;;
    superuser)
        echo "Creating superuser..."
        docker-compose exec backend python manage.py createsuperuser
        ;;
    collectstatic)
        echo "Collecting static files..."
        docker-compose exec backend python manage.py collectstatic --noinput
        ;;
    ps)
        echo "Container status:"
        docker-compose ps
        ;;
    clean)
        echo "Cleaning up volumes..."
        docker-compose down -v
        ;;
    rebuild)
        echo "Rebuilding everything..."
        docker-compose down -v
        docker-compose build
        docker-compose up
        ;;
    help)
        show_help
        ;;
    *)
        echo "Unknown command: $COMMAND"
        echo ""
        show_help
        exit 1
        ;;
esac
