UID := $(shell id -u)
GID := $(shell id -g)

up:
	docker compose up -d --build

down:
	docker compose down

artisan:
	docker compose exec --user $(UID):$(GID) backend php artisan $(cmd)

migrate:
	docker compose exec --user $(UID):$(GID) backend php artisan migrate --force
	docker compose exec --user $(UID):$(GID) backend php artisan storage:link --force

test:
	docker compose exec --user $(UID):$(GID) backend php artisan test
