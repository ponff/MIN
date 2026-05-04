#!/bin/bash
set -e

export DJANGO_SETTINGS_MODULE=neodis.settings

echo "🔄 Waiting for database..."
for i in {1..30}; do
  if python -c "import psycopg2; psycopg2.connect(dbname='$POSTGRES_DB', user='$POSTGRES_USER', password='$POSTGRES_PASSWORD', host='$DB_HOST', port='$DB_PORT')" 2>/dev/null; then
    echo "✅ Database is ready!"
    break
  fi
  echo "⏳ Attempt $i/30..."
  sleep 1
done

cd /app

export PYTHONPATH=/app/neodis

echo "🔄 Running migrations..."
python neodis/manage.py migrate --noinput || true

echo "🔄 Collecting static files..."
python neodis/manage.py collectstatic --noinput --clear || true

echo "🚀 Starting Daphne server..."
exec daphne -b 0.0.0.0 -p 8000 neodis.asgi:application

echo "🔄 Creating superuser..."
python manage.py shell << EOF || true
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@example.com', 'admin')
    print("✅ Superuser created")
else:
    print("ℹ️ Superuser already exists")
EOF

echo "✅ Backend is ready!"
echo "🚀 Starting Gunicorn..."
export PYTHONPATH=/app/neodis
exec gunicorn --bind 0.0.0.0:8000 --log-level info neodis.wsgi:application
