---
title: "Implementing Observability in FastAPI Applications"
date: "2025-05-24"
updated: "2026-12-31"
description: "A practical guide to implementing observability in FastAPI applications using OpenTelemetry, Prometheus, and Grafana"
---

Modern applications require robust observability to understand their behavior, performance, and health. Let's see how to add traces, metrics and logs to a FastAPI application.

## The Three Pillars of Observability

1. **Metrics**: Quantitative measurements over time
2. **Traces**: Request flow through your system
3. **Logs**: Detailed event records

```bash
pip install fastapi "sqlalchemy[asyncio]" structlog prometheus-fastapi-instrumentator \
  opentelemetry-sdk opentelemetry-exporter-otlp-proto-grpc \
  opentelemetry-instrumentation-fastapi opentelemetry-instrumentation-sqlalchemy
```

## Tracing with OpenTelemetry

The instrumentation libraries create a span for every request and every SQL query, so there is no need to write database spans by hand.

```python showLineNumbers title="app/telemetry.py"
from fastapi import FastAPI
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from sqlalchemy import Engine


def setup_tracing(app: FastAPI, engine: Engine) -> None:
    # The service name and the endpoint come from the environment:
    # OTEL_SERVICE_NAME and OTEL_EXPORTER_OTLP_ENDPOINT
    provider = TracerProvider()
    provider.add_span_processor(BatchSpanProcessor(OTLPSpanExporter()))
    trace.set_tracer_provider(provider)

    FastAPIInstrumentor.instrument_app(app, excluded_urls="health,metrics")
    SQLAlchemyInstrumentor().instrument(engine=engine)
```

With an async engine, pass `engine.sync_engine`. Avoid adding query parameters to the spans: they often contain personal data.

## Prometheus Metrics

`prometheus-fastapi-instrumentator` already exposes `http_requests_total` and `http_request_duration_seconds`, so you only have to define your own business metrics. If you register another metric with one of those names, the two collide.

```python showLineNumbers title="app/metrics.py"
from fastapi import FastAPI
from prometheus_client import Counter, Gauge
from prometheus_fastapi_instrumentator import Instrumentator

ORDER_VALUE = Counter(
    "order_value_usd_total",
    "Total value of orders, in US dollars",
    ["product_category"],
)

JOBS_IN_PROGRESS = Gauge(
    "jobs_in_progress",
    "Number of jobs being processed",
)


def track_order(category: str, value: float) -> None:
    ORDER_VALUE.labels(product_category=category).inc(value)


def process_job(job) -> None:
    with JOBS_IN_PROGRESS.track_inprogress():  # goes back down when it ends
        job.run()


def setup_metrics(app: FastAPI) -> None:
    Instrumentator().instrument(app).expose(app, include_in_schema=False)
```

The instrumentator labels requests with the route template (`/users/{user_id}`) and not with the real path. That matters: one label value per user would create millions of time series.

If you run Uvicorn with several workers, each process has its own counters. Set up the [multiprocess mode](https://prometheus.github.io/client_python/multiprocess/) of the Prometheus client, or run one worker per container.

## Structured Logging

Each log line is a JSON object with the request ID and the trace ID, so you can go from a log to its trace.

```python showLineNumbers title="app/logs.py"
import time
import uuid

import structlog
from fastapi import FastAPI, Request
from opentelemetry import trace

structlog.configure(
    processors=[
        structlog.contextvars.merge_contextvars,
        structlog.processors.add_log_level,
        structlog.processors.TimeStamper(fmt="iso", utc=True),
        structlog.processors.format_exc_info,
        structlog.processors.JSONRenderer(),
    ]
)

logger = structlog.get_logger()


def setup_logging(app: FastAPI) -> None:
    @app.middleware("http")
    async def log_requests(request: Request, call_next):
        request_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())
        span = trace.get_current_span().get_span_context()

        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            request_id=request_id,
            trace_id=format(span.trace_id, "032x"),
            method=request.method,
            path=request.url.path,
        )

        start = time.perf_counter()
        try:
            response = await call_next(request)
        except Exception:
            logger.exception("request_failed")
            raise

        logger.info(
            "request_processed",
            status_code=response.status_code,
            duration_ms=round((time.perf_counter() - start) * 1000, 2),
        )
        response.headers["X-Request-ID"] = request_id
        return response
```

## Health Checks

Use two endpoints. *Liveness* says the process is running; if it fails, the orchestrator restarts the container. *Readiness* says the service can take traffic, and it must return an error status when a dependency is down. If the database check were in the liveness probe, a database outage would restart every instance and make things worse.

```python showLineNumbers title="app/health.py"
from fastapi import APIRouter, Response
from sqlalchemy import Engine, text


def health_router(engine: Engine) -> APIRouter:
    router = APIRouter(prefix="/health", include_in_schema=False)

    @router.get("/live")
    def live():
        return {"status": "ok"}

    @router.get("/ready")
    def ready(response: Response):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
        except Exception:
            response.status_code = 503
            return {"status": "unavailable", "checks": {"database": "down"}}
        return {"status": "ok", "checks": {"database": "up"}}

    return router
```

Don't return the exception text: it can reveal host names and credentials.

## Putting It Together

```python showLineNumbers title="app/main.py"
import os

from fastapi import FastAPI
from sqlalchemy import create_engine

from app.health import health_router
from app.logs import setup_logging
from app.metrics import setup_metrics
from app.telemetry import setup_tracing

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)

app = FastAPI()
app.include_router(health_router(engine))
setup_logging(app)
setup_metrics(app)
setup_tracing(app, engine)  # last, so the span wraps the other middleware
```

## Docker Compose Setup

```yaml showLineNumbers title="docker-compose.yml"
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
      OTEL_SERVICE_NAME: my-api
      OTEL_EXPORTER_OTLP_ENDPOINT: http://jaeger:4317
    depends_on:
      - jaeger

  jaeger:
    image: jaegertracing/jaeger:latest
    ports:
      - "16686:16686"

  prometheus:
    image: prom/prometheus:latest
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml:ro

  grafana:
    image: grafana/grafana:latest
    ports:
      - "3000:3000"
    environment:
      GF_SECURITY_ADMIN_PASSWORD: ${GRAFANA_PASSWORD:?set it in .env}
    volumes:
      - grafana_data:/var/lib/grafana

volumes:
  grafana_data:
```

```yaml showLineNumbers title="prometheus.yml"
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: my-api
    static_configs:
      - targets: ["app:8000"]
```

This setup is for local development. In production, pin the image versions and don't expose these ports to the internet.

## Grafana Dashboard

Add Prometheus (`http://prometheus:9090`) as a data source and start with these three queries:

```txt title="Request rate by route"
sum by (handler) (rate(http_requests_total[5m]))
```

```txt title="Error ratio"
sum(rate(http_requests_total{status="5xx"}[5m])) / sum(rate(http_requests_total[5m]))
```

```txt title="95th percentile latency by route"
histogram_quantile(0.95, sum by (le, handler) (rate(http_request_duration_seconds_bucket[5m])))
```

## Best Practices

1. **Consistent Naming**: Use the same names and units across services
2. **Cardinality Control**: Never use user IDs, emails or raw paths as metric labels
3. **Sampling**: In high-traffic systems, keep a fraction of the traces plus the slow and failed ones
4. **Context Propagation**: Make sure the trace context travels across services and queues
5. **Alert Configuration**: Alert on what users notice (errors, latency), based on SLOs
6. **Privacy**: Keep passwords, tokens and personal data out of logs and spans

## Conclusion

Start small: request rate, errors and latency from the instrumentator, traces from OpenTelemetry, and JSON logs that share the trace ID. That is enough to answer the first question in any incident, which is where the problem is.

Remember that observability is not just about collecting data. It's about making that data useful to understand your system's behavior.
