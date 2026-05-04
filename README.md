# Неодис - Безопасный мессенджер с видео/аудио звонками

Готовое к производству приложение Django + React с поддержкой веб-сокетов, полностью контейнеризировано с помощью Docker и Docker Compose.

## 🚀 Быстрый старт

### Предварительные требования
- Docker & Docker Compose
- Минимум 4 ГБ ОЗУ
- 2 ГБ свободного места на диске

### 1️⃣ Клонируем и подготавливаем
```bash
cd neodis
cp .env.example .env
# Отредактируйте .env с вашими значениями
```

### 2️⃣ Запускаем Docker

**На Linux/Mac:**
```bash
chmod +x docker.sh
./docker.sh up
```

**На Windows (PowerShell):**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
./docker.ps1 up
```

**Или стандартная команда:**
```bash
docker-compose up
```

### 3️⃣ Первый запуск
- Фронтенд: http://localhost:80
- API бэкенда: http://localhost:8000/api/
- Панель администратора: http://localhost:8000/admin/
  - Логин: admin
  - Пароль: из DJANGO_SUPERUSER_PASSWORD в .env

## 📁 Структура проекта

```
neodis/
├── back/                 # Бэкенд Django
│   ├── neodis/          # Проект Django
│   │   ├── accounts/    # Управление пользователями
│   │   ├── chats/       # Модели чатов
│   │   ├── chat_messages/ # Сообщения и веб-сокеты
│   │   └── calls/       # Видео/аудио звонки
│   ├── requirements.txt  # Зависимости Python
│   └── Dockerfile       # Образ бэкенда (многоэтапный)
├── front/               # Фронтенд React
│   ├── src/             # Компоненты React
│   ├── package.json     # Зависимости Node
│   ├── nginx.conf       # Конфигурация Nginx
│   └── Dockerfile       # Образ фронтенда (многоэтапный)
├── docker-compose.yml   # Конфигурация для продакшена
├── docker-compose.override.yml # Конфигурация для разработки
├── .env.example         # Шаблон переменных окружения
├── docker.sh            # Скрипт-помощник для Linux/Mac
├── docker.ps1           # Скрипт PowerShell для Windows
└── Makefile             # Команды Make

```

## 🛠️ Команды

### Linux/Mac с использованием docker.sh
```bash
./docker.sh build           # Пересборка образов
./docker.sh up              # Запуск всех сервисов
./docker.sh down            # Остановка сервисов
./docker.sh logs            # Просмотр логов
./docker.sh logs-backend    # Логи бэкенда
./docker.sh migrate         # Миграции БД
./docker.sh superuser       # Создать суперпользователя
./docker.sh shell           # Оболочка Django
./docker.sh clean           # Удалить контейнеры и тома
./docker.sh rebuild         # Полная пересборка
```

### Windows с использованием docker.ps1
```powershell
./docker.ps1 build          # Пересборка образов
./docker.ps1 up             # Запуск всех сервисов
./docker.ps1 down           # Остановка сервисов
./docker.ps1 logs           # Просмотр логов
./docker.ps1 logs-backend   # Логи бэкенда
```

### Или стандартные команды Docker Compose
```bash
docker-compose up -d                    # Запуск в фоне
docker-compose down                     # Остановка
docker-compose logs -f backend          # Логи бэкенда
docker-compose exec backend bash        # Bash в контейнере
docker-compose ps                       # Статус контейнеров
docker-compose build --no-cache         # Пересборка без кэша
```

### Или команды Make (Linux/Mac)
```bash
make up                 # Запуск
make down               # Остановка
make logs               # Логи
make migrate            # Миграции
make shell              # Оболочка Django
make clean              # Очистка
```

## 🔐 Переменные окружения

Скопируйте `.env.example` в `.env` и отредактируйте:

```env
# Обязательные для продакшена
SECRET_KEY=ваш-супер-секретный-ключ
DEBUG=False
ALLOWED_HOSTS=вашдомен.com,www.вашдомен.com

# База данных
POSTGRES_PASSWORD=безопасный_пароль
POSTGRES_USER=postgres
POSTGRES_DB=neodis

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# Суперпользователь Django
DJANGO_SUPERUSER_PASSWORD=безопасный_пароль
DJANGO_SUPERUSER_EMAIL=admin@example.com

# Порты (можно менять, если заняты)
BACKEND_PORT=8000
FRONTEND_PORT=80
```

## 📊 Архитектура сервисов

```
┌─────────────────────────────────────────────────────────┐
│                 Фронтенд (React + Nginx)                │
│                    Порт: 80/443                         │
└──────────┬──────────────────────────────┬───────────────┘
           │ HTTP/API                     │ Веб-сокеты
           ↓                              ↓
┌─────────────────────────────────────────────────────────┐
│            Бэкенд (Django + Daphne ASGI)               │
│                   Порт: 8000                           │
│  • PostgreSQL: Пользователи, Чаты, Сообщения, Звонки  │
│  • Redis: Маршрутизация веб-сокетов, Кэширование       │
│  • Channels: Сообщения в реальном времени и звонки     │
└──────────┬─────────────────────────┬────────────────────┘
           │                         │
    ┌─────↓───────┐        ┌────────↓────────┐
    │ PostgreSQL  │        │     Redis       │
    │   Порт 5432 │        │   Порт 6379    │
    │   (persist) │        │   (cache/ws)   │
    └─────────────┘        └─────────────────┘
```

## 🐳 Образы Docker

Все образы используют многоэтапные сборки для минимальных размеров:

- **Бэкенд**: python:3.13-slim → ~400 МБ
- **Фронтенд**: node:20-alpine + nginx:alpine → ~100 МБ
- **PostgreSQL**: postgres:15-alpine → ~150 МБ
- **Redis**: redis:7-alpine → ~30 МБ

## 🏥 Проверки здоровья

Все сервисы имеют встроенные проверки здоровья:

```bash
docker-compose ps
# СТАТУС должен показывать "healthy"
```

## 🔄 Разработка vs Продакшен

### Разработка
- `docker-compose.override.yml` применяется автоматически
- Горячая перезагрузка включена
- DEBUG=True
- Логирование в консоль

### Продакшен
- Используется только `docker-compose.yml`
- DEBUG=False
- Сжатие Gzip
- Заголовки безопасности
- Оптимизированное кэширование

## 🚨 Устранение неполадок

### Ошибка "Database connection refused"
```bash
docker-compose logs db
docker-compose restart db
```

### Ошибка "Redis connection refused"
```bash
docker-compose logs redis
docker-compose restart redis
```

### Порты уже заняты
Измените в `.env`:
```env
BACKEND_PORT=8001
FRONTEND_PORT=8080
DB_PORT=5433
REDIS_PORT=6380
```

### Полная очистка (спасибо, Docker!)
```bash
docker-compose down -v      # Удалить все тома
docker system prune -a       # Очистить систему
docker-compose up           # Чистый старт
```

## 📝 Основные компоненты

### Бэкенд (Django)
- **Аккаунты**: Профили пользователей, аутентификация
- **Чаты**: Личные и групповые разговоры
- **Сообщения чатов**: Зашифрованные сообщения, вложения, отслеживание статуса
- **Звонки**: Логирование видео/аудио звонков
- **Веб-сокеты**: Сообщения в реальном времени через Channels + Redis

### Фронтенд (React)
- Современный React 19 с хуками
- React Router для навигации
- Socket.io для обновлений в реальном времени
- JWT для аутентификации
- Axios для HTTP-запросов

### База данных (PostgreSQL)
- Индексированные запросы для производительности
- Поддержка полнотекстового поиска
- JSONB для гибких настроек

### Кэш/Очередь (Redis)
- Маршрутизация сообщений веб-сокетов
- Кэширование сессий
- Очереди задач (будущее)

## 🔒 Безопасность

- ✅ Аутентификация JWT
- ✅ Поддержка сквозного шифрования (public_key в модели User)
- ✅ Защита от CSRF
- ✅ Заголовки безопасности (X-Frame-Options, X-Content-Type-Options и т.д.)
- ✅ Валидация паролей
- ✅ Безопасные учётные данные базы данных через переменные окружения
- ✅ Готовность к ограничению скорости
- ✅ Защита от SQL-инъекций через ORM

## 📚 Дополнительно

- [Документация Django](https://docs.djangoproject.com/)
- [Документация Docker](https://docs.docker.com/)
- [Документация React](https://react.dev/)
- [Документация Django Channels](https://channels.readthedocs.io/)
- [Документация PostgreSQL](https://www.postgresql.org/docs/)

## 📧 Поддержка

Для вопросов и проблем создавайте Issues в репозитории.

## 📄 Лицензия

Лицензия MIT - свободно используйте в своих проектах!

---

**Успешного запуска! 🎉**
