FROM php:8.3-fpm-alpine

# Instala dependências do sistema e extensão do PostgreSQL
RUN apk add --no-cache \
    git \
    curl \
    libpng-dev \
    oniguruma-dev \
    libxml2-dev \
    zip \
    unzip \
    postgresql-dev \
    && docker-php-ext-install pdo pdo_pgsql mbstring exif pcntl bcmath gd

# Instala o Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/backend

# Mantém o limite do PHP alinhado ao limite do Nginx e da validação Laravel.
COPY php.ini /usr/local/etc/php/conf.d/zz-soundbox-upload.ini
