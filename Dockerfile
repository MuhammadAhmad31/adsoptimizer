FROM php:8.3-cli

WORKDIR /var/www/html

RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libzip-dev \
    libsqlite3-dev \
    libjpeg-dev \
    libfreetype6-dev \
    netcat-openbsd

RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo pdo_mysql pdo_sqlite mbstring exif pcntl bcmath gd zip

RUN pecl install redis && docker-php-ext-enable redis

RUN curl -sL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

RUN useradd -G www-data,root -u 1000 -d /home/dev dev
RUN mkdir -p /home/dev/.composer && \
    chown -R dev:dev /home/dev

COPY . /var/www/html
RUN chown -R dev:dev /var/www/html

USER dev

RUN composer install --no-interaction --optimize-autoloader --no-scripts
RUN npm install

EXPOSE 8000 5173

CMD ["sh", "-c", "until nc -z mysql 3306; do sleep 2; done; php artisan migrate --force && (php -d max_execution_time=600 artisan serve --host=0.0.0.0 & npm run dev)"]
