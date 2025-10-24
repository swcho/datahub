.PHONY: help install start stop restart clean logs test

help:
	@echo "DataHub TypeScript Ingestion - Available Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make install          - Install Node.js dependencies"
	@echo "  make setup            - Full setup (Docker + Node.js)"
	@echo ""
	@echo "DataHub Control:"
	@echo "  make start            - Start DataHub services"
	@echo "  make stop             - Stop DataHub services"
	@echo "  make restart          - Restart DataHub services"
	@echo "  make clean            - Stop services and remove all data"
	@echo "  make logs             - View all service logs"
	@echo "  make logs-gms         - View GMS (backend) logs"
	@echo "  make ps               - Show service status"
	@echo ""
	@echo "Examples:"
	@echo "  make example-all      - Run all examples"
	@echo "  make example-dataset  - Ingest sample dataset"
	@echo "  make example-lineage  - Ingest lineage relationships"
	@echo "  make example-tags     - Add tags and glossary terms"
	@echo "  make example-search   - Search and query metadata"
	@echo ""
	@echo "Development:"
	@echo "  make build            - Build TypeScript code"
	@echo "  make lint             - Run ESLint"
	@echo "  make format           - Format code with Prettier"
	@echo "  make test-connection  - Test DataHub connection"

install:
	npm install

setup: install
	cp -n .env.example .env || true
	@echo "Setup complete! Now run 'make start' to start DataHub"

start:
	docker-compose up -d
	@echo "DataHub is starting... This takes 2-3 minutes"
	@echo "Check status with: make ps"
	@echo "View logs with: make logs"

stop:
	docker-compose down

restart:
	docker-compose restart

clean:
	docker-compose down -v
	@echo "All DataHub data has been removed"

logs:
	docker-compose logs -f

logs-gms:
	docker-compose logs -f datahub-gms

ps:
	docker-compose ps

build:
	npm run build

lint:
	npm run lint

format:
	npm run format

test-connection:
	npm start

example-all: example-dataset example-lineage example-tags example-search

example-dataset:
	npm run ingest:dataset

example-lineage:
	npm run ingest:lineage

example-tags:
	npm run ingest:tags

example-search:
	npm run query:search
