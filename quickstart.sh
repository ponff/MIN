#!/bin/bash

# Neodis Messenger - Быстрый старт

echo "🚀 Neodis Messenger - Quick Start"
echo "=================================="
echo ""

# Проверка Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен!"
    echo "Установите Docker с: https://docs.docker.com/get-docker/"
    exit 1
fi

# Проверка Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен!"
    echo "Установите Docker Compose с: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker установлен"
echo "✅ Docker Compose установлен"
echo ""

# Проверка .env файла
if [ ! -f .env ]; then
    echo "📝 Создаю .env файл из шаблона..."
    cp .env.example .env
    echo "✅ .env создан"
    echo ""
    echo "⚠️  Отредактируйте .env если нужно изменить пароли"
    echo "Ключевые переменные:"
    echo "  - SECRET_KEY: для production должен быть случайный"
    echo "  - POSTGRES_PASSWORD: пароль базы данных"
    echo "  - DJANGO_SUPERUSER_PASSWORD: пароль администратора"
    echo ""
fi

# Запуск Docker Compose
echo "🐳 Запускаю Docker Compose..."
echo ""

docker-compose up

# При остановке выводим helpful информацию
echo ""
echo "=================================="
echo "✅ Мессенджер остановлен"
echo ""
echo "Для следующего старта используйте:"
echo "  docker-compose up"
echo ""
echo "Чтобы остановить контейнеры в background:"
echo "  docker-compose down"
echo ""
echo "Untuk настройку и администрирование:"
echo "  http://localhost:8000/admin/"
echo "  Username: admin"
echo "  Password: (из DJANGO_SUPERUSER_PASSWORD в .env)"
echo ""
