---
title: "Deploying FastAPI Applications with Nginx: A Production Guide"
date: "2025-05-22"
updated: "2026-12-31"
description: "Learn how to deploy FastAPI applications in production using Nginx as a reverse proxy"
---

Deploying a FastAPI application properly requires careful consideration of performance, security, and reliability. In this guide, we'll explore how to deploy FastAPI applications using Nginx as a reverse proxy.

## Why Use Nginx with FastAPI?

Nginx offers several benefits when used as a reverse proxy:

- **Load Balancing**: Distribute traffic across multiple FastAPI instances
- **TLS Termination**: Handle HTTPS efficiently
- **Static File Serving**: Serve static files without touching the Python process
- **Caching**: Cache responses at the proxy level
- **Security**: Rate limiting and request filtering before traffic reaches the application

## Basic Nginx Configuration

```nginx showLineNumbers title="nginx/default.conf"
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /static/ {
        alias /path/to/your/static/files/;
        expires 1h;
        add_header Cache-Control "public, no-transform";
    }
}
```

Without the `X-Forwarded-*` headers, FastAPI sees every request as coming from Nginx over plain HTTP. Uvicorn only trusts them from the addresses in `--forwarded-allow-ips`, which defaults to `127.0.0.1`.

## TLS Configuration

Redirect HTTP to HTTPS and terminate TLS in Nginx:

```nginx showLineNumbers title="nginx/ssl.conf"
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$host$request_uri;
}

server {
    # Since Nginx 1.25.1, use "listen 443 ssl;" and a separate "http2 on;"
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.yourdomain.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;

    # HSTS: enable it once every subdomain you care about works over HTTPS
    # add_header Strict-Transport-Security "max-age=63072000" always;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The rest of the snippets go inside this HTTPS server, unless they say otherwise.

## Load Balancing Configuration

```nginx showLineNumbers title="nginx/load-balancing.conf"
# In the http block
upstream fastapi_cluster {
    server 127.0.0.1:8000;
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;
    keepalive 32;
}

# In the server block
location / {
    proxy_pass http://fastapi_cluster;
    proxy_http_version 1.1;
    proxy_set_header Connection "";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

A common mistake is to set only `Connection` here. As soon as a `location` has one `proxy_set_header`, it stops inheriting the ones from the outer level, and the application receives `Host: fastapi_cluster`. The same rule applies to `add_header`.

Several instances make sense across machines or containers. On a single server, one Uvicorn with `--workers` is simpler.

## Rate Limiting

```nginx showLineNumbers title="nginx/rate-limiting.conf" {2,6-7}
# In the http block
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

# In the server block
location /api/ {
    limit_req zone=api_limit burst=20 nodelay;
    limit_req_status 429;
    proxy_pass http://fastapi_cluster;
    # ...plus the same proxy_* lines as above
}
```

The default status for a limited request is 503, which looks like an outage; 429 tells the client what happened. If there's a load balancer or CDN in front of Nginx, configure the `realip` module first. Otherwise all your users share the same IP and the same limit.

## Systemd Service Configuration

```ini showLineNumbers title="systemd/fastapi.service"
[Unit]
Description=FastAPI application
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/your/app
ExecStart=/path/to/your/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Uvicorn listens on `127.0.0.1`, so the only way in is through Nginx.

## Docker Compose Setup

This is the same deployment with containers. Two things change in the Nginx configuration: the upstream is `http://fastapi:8000` instead of `127.0.0.1`, and Uvicorn has to trust the proxy's address inside the Docker network.

```yaml showLineNumbers title="docker-compose.yml"
services:
  nginx:
    image: nginx:stable-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
      - ./certbot/conf:/etc/letsencrypt:ro
    depends_on:
      - fastapi

  fastapi:
    build: .
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4 --forwarded-allow-ips="*"
    environment:
      DATABASE_URL: postgresql+psycopg://app:${POSTGRES_PASSWORD}@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set it in .env}
      POSTGRES_DB: app
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

volumes:
  postgres_data:
```

`--forwarded-allow-ips="*"` is safe here only because the `fastapi` service doesn't publish any port. The password comes from an `.env` file that stays out of the repository.

## Security Headers

```nginx showLineNumbers title="nginx/security-headers.conf"
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'none'; frame-ancestors 'none'" always;
```

This Content Security Policy is meant for an API that returns JSON. It blocks everything, including the scripts of the `/docs` page, so give that path its own policy if you publish it. I left out `X-XSS-Protection` on purpose: browsers removed the filter it controlled, and OWASP recommends not setting it.

## Monitoring

```nginx showLineNumbers title="nginx/monitoring.conf"
access_log /var/log/nginx/api.access.log combined buffer=512k flush=1m;
error_log /var/log/nginx/api.error.log warn;

# Enable stub status for monitoring
location /nginx_status {
    stub_status;
    allow 127.0.0.1;
    deny all;
}
```

## Conclusion

Before going live, run `nginx -t` to validate the configuration and check that:

- HTTP redirects to HTTPS and certificates renew automatically
- The application receives the right `Host` and client IP
- Uvicorn isn't reachable from outside
- Rate limiting returns 429 and doesn't group all users under one IP
- Credentials aren't in the repository

In the next article, we'll look at [implementing observability in FastAPI applications](/writings/observability-fastapi/).
