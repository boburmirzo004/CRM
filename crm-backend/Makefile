# Docker-compose buyruqlari uchun qisqartmalar
DC = docker-compose -f crm_docker/docker-compose.yml --env-file .env

.PHONY: build up down restart logs ps shell migrate migrations static

# Hammasini build qilish va ishga tushirish (Siz so'ragan buyruq)
build:
	$(DC) up -d --build

# Konteynerlarni yoqish
up:
	$(DC) up -d

# Konteynerlarni to'xtatish
down:
	$(DC) down

# Konteynerlarni qayta yoqish
restart:
	$(DC) restart

# Loglarni ko'rish
logs:
	$(DC) logs -f

# Konteynerlar holatini ko'rish
ps:
	$(DC) ps

# Backend konteyneriga kirish (Terminal)
shell:
	$(DC) exec backend sh

# Migratsiyalarni amalga oshirish
migrate:
	$(DC) exec backend python manage.py migrate

# Yangi migratsiyalar yaratish
migrations:
	$(DC) exec backend python manage.py makemigrations

# Static fayllarni yig'ish
static:
	$(DC) exec backend python manage.py collectstatic --noinput
