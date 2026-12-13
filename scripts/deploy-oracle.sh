#!/bin/bash
set -euo pipefail

if [[ -f .env ]]; then
  set -a
  source .env
  set +a
fi

DOMAIN="${1:-}"
if [[ -z "$DOMAIN" ]]; then
  echo "Usage: ./scripts/deploy-oracle.sh app.example.com"
  exit 1
fi

if [[ -z "${LETSENCRYPT_EMAIL:-}" ]]; then
  echo "LETSENCRYPT_EMAIL must be set in .env"
  exit 1
fi

cp docker/nginx.init.conf docker/nginx.prod.conf

docker compose -f docker-compose.prod.yml up -d postgres redis
until docker compose -f docker-compose.prod.yml exec -T postgres pg_isready -U "${POSTGRES_USER}" -d "${POSTGRES_DB}"; do
  sleep 3
done

docker compose -f docker-compose.prod.yml run --rm backend python manage.py migrate --noinput
docker compose -f docker-compose.prod.yml run --rm backend python manage.py collectstatic --noinput

docker compose -f docker-compose.prod.yml up -d --build backend celery celery-beat frontend nginx

docker compose -f docker-compose.prod.yml run --rm --entrypoint certbot certbot certonly \
  --webroot -w /var/www/certbot \
  --email "${LETSENCRYPT_EMAIL}" \
  --agree-tos --no-eff-email -d "$DOMAIN"

sed "s/DOMAIN_PLACEHOLDER/${DOMAIN}/g" docker/nginx.ssl.conf > docker/nginx.prod.conf

docker compose -f docker-compose.prod.yml up -d certbot
docker compose -f docker-compose.prod.yml exec nginx nginx -t
docker compose -f docker-compose.prod.yml exec nginx nginx -s reload

docker compose -f docker-compose.prod.yml ps
