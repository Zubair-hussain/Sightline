FROM php:cli-alpine
COPY php/ /app
COPY shared /shared
ENV PHP_CLI_SERVER_WORKERS=8
CMD ["php", "-S", "0.0.0.0:8080", "/app/index.php"]
