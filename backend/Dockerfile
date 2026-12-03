FROM php:8.3-cli

RUN apt-get update && apt-get install -y \
    git unzip libpq-dev libzip-dev zip \
    && docker-php-ext-install pdo pdo_pgsql zip

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . .

RUN echo "upload_max_filesize=50M\npost_max_size=55M\nmemory_limit=256M" > /usr/local/etc/php/conf.d/uploads.ini \
    && composer install --no-dev --optimize-autoloader \
    && php artisan storage:link || true

CMD php artisan migrate --force && php -S 0.0.0.0:${PORT:-8000} -t public