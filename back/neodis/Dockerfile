# Build stage
FROM python:3.13-slim as builder

WORKDIR /build

# Установка системных зависимостей для компиляции
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --user --no-cache-dir -r requirements.txt

# Final stage
FROM python:3.13-slim

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Установка runtime зависимостей
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Копируем установленные пакеты из builder
COPY --from=builder /root/.local /root/.local

# Устанавливаем PATH
ENV PATH=/root/.local/bin:$PATH

COPY . .

# Create directories
RUN mkdir -p /app/staticfiles /app/media && \
    chmod +x /app/entrypoint_simple.sh

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint_simple.sh"]
