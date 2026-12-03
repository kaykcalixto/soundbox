UID := $(shell id -u)
GID := $(shell id -g)

up:
	docker compose up -d

down:
	docker compose down

artisan:
	docker compose exec --user $(UID):$(GID) backend php artisan $(cmd)

migrate:
	docker compose exec --user $(UID):$(GID) backend php artisan migrate

test:
	docker compose exec --user $(UID):$(GID) backend php artisan test