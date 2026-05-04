.PHONY: help build up down logs shell migrate superuser collectstatic clean rebuild

help:
	@echo "Neodis Docker Commands"
	@echo "====================="
	@echo "make build          - Build Docker images"
	@echo "make up             - Start all services"
	@echo "make down           - Stop all services"
	@echo "make logs           - View all logs (follow mode)"
	@echo "make logs-backend   - View backend logs"
	@echo "make logs-frontend  - View frontend logs"
	@echo "make logs-db        - View database logs"
	@echo "make shell          - Django shell"
	@echo "make migrate        - Run Django migrations"
	@echo "make superuser      - Create superuser"
	@echo "make collectstatic  - Collect static files"
	@echo "make ps             - Show running containers"
	@echo "make clean          - Stop containers and remove volumes"
	@echo "make rebuild        - Full rebuild and restart"

build:
	docker-compose build

up:
	docker-compose up

down:
	docker-compose down

logs:
	docker-compose logs -f

logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

logs-db:
	docker-compose logs -f db

shell:
	docker-compose exec backend python manage.py shell

migrate:
	docker-compose exec backend python manage.py migrate

superuser:
	docker-compose exec backend python manage.py createsuperuser

collectstatic:
	docker-compose exec backend python manage.py collectstatic --noinput

ps:
	docker-compose ps

clean:
	docker-compose down -v

rebuild: clean build up

.PHONY: help
