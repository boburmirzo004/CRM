# ==============================================================
# STAGE 1: Builder
# Faqat kutubxonalarni o'rnatish uchun
# ==============================================================
FROM python:3.11-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    POETRY_VERSION=1.7.1 \
    POETRY_HOME="/opt/poetry" \
    POETRY_VIRTUALENVS_CREATE=false \
    POETRY_NO_INTERACTION=1

ENV PATH="$POETRY_HOME/bin:$PATH"

# Tizim kutubxonalari (build uchun)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Poetry o'rnatish
RUN curl -sSL https://install.python-poetry.org | python3 -

WORKDIR /app

# Dependency fayllarini avval ko'chirish (Docker cache uchun)
COPY pyproject.toml poetry.lock ./

# Faqat asosiy (production) kutubxonalarni o'rnatish
RUN poetry install --no-root --only main && \
    pip install gunicorn daphne

# ==============================================================
# STAGE 2: Final Production Image
# Kichik, xavfsiz image
# ==============================================================
FROM python:3.11-slim AS final

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DJANGO_SETTINGS_MODULE=config.settings.prod

# Faqat runtime kutubxonalari
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    curl \
    gettext \
    && rm -rf /var/lib/apt/lists/*

# Xavfsizlik uchun root bo'lmagan user yaratish
RUN groupadd -r django && useradd -r -g django -m django

WORKDIR /app

# Builder stage dan o'rnatilgan kutubxonalarni ko'chirish
COPY --from=builder /usr/local/lib/python3.11/site-packages /usr/local/lib/python3.11/site-packages
COPY --from=builder /usr/local/bin /usr/local/bin

# Loyiha fayllarini ko'chirish
COPY --chown=django:django . .

# Static, media va logs papkalarini yaratish
RUN mkdir -p /app/staticfiles /app/media /logs /static /media \
    && chown -R django:django /app/staticfiles /app/media /logs /static /media

USER django

EXPOSE 8000

# Default: Gunicorn (HTTP API uchun)
CMD ["gunicorn", "config.wsgi:application", \
    "--bind", "0.0.0.0:8000", \
    "--workers", "4", \
    "--threads", "2", \
    "--timeout", "120", \
    "--access-logfile", "-", \
    "--error-logfile", "-"]
