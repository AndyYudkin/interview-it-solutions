.PHONY: up down up-dev down-dev

up: .env
	docker compose up --build

down:
	docker compose down -v

up-dev: .env
	docker compose -f docker-compose.dev.yml up -d --wait

down-dev:
	docker compose -f docker-compose.dev.yml down

.env:
	cp .env.example .env
