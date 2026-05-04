#!/bin/sh
set -e

export DJANGO_SETTINGS_MODULE=neodis.settings

echo "Waiting for database to be ready..."
python -c "
import socket
import time
import sys

host = '$DB_HOST'
port = int('$DB_PORT')
timeout = 30
start_time = time.time()

while time.time() - start_time < timeout:
    try:
        socket.create_connection((host, port), timeout=5)
        print('Database is ready!')
        sys.exit(0)
    except (socket.timeout, socket.error):
        time.sleep(1)

print('Database failed to respond after 30 seconds')
sys.exit(1)
"

echo "Running Django migrations..."
python neodis/manage.py migrate --noinput

echo "Collecting static files..."
python neodis/manage.py collectstatic --noinput

echo "Creating superuser..."
python neodis/manage.py shell << END
from django.contrib.auth import get_user_model
User = get_user_model()
username = "$DJANGO_SUPERUSER_USERNAME"
email = "$DJANGO_SUPERUSER_EMAIL"
password = "$DJANGO_SUPERUSER_PASSWORD"

if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username, email, password)
    print(f"Superuser '{username}' created")
else:
    print(f"Superuser '{username}' already exists")
END

echo "Starting Daphne server..."
cd neodis && exec daphne -b 0.0.0.0 -p 8000 neodis.asgi:application
