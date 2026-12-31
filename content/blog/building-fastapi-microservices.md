---
title: "Building Production-Ready Microservices with FastAPI"
date: "2025-05-21"
updated: "2026-12-31"
description: "A practical guide to building scalable and maintainable microservices using FastAPI"
---

FastAPI has become one of the most popular Python frameworks for building high-performance APIs. In this article, we'll build the skeleton of a small users service and look at the pieces you need before taking it to production.

## Why FastAPI for Microservices?

FastAPI offers several advantages that make it a good fit for microservices:

- **Performance**: Built on Starlette and Pydantic, it's one of the fastest Python web frameworks
- **Type Safety**: Request and response validation from standard Python type hints
- **Automatic Documentation**: OpenAPI schema, Swagger UI and ReDoc out of the box
- **Async Support**: First-class support for `async`/`await`, and plain functions run in a thread pool
- **Dependency Injection**: Database sessions, authentication and configuration are declared, and easy to replace in tests

## Project Structure

```bash showLineNumbers title="Project Structure"
├── app
│   ├── __init__.py
│   ├── main.py
│   ├── api
│   │   ├── __init__.py
│   │   └── users.py
│   ├── core
│   │   ├── __init__.py
│   │   ├── errors.py
│   │   └── middleware.py
│   ├── db
│   │   ├── __init__.py
│   │   └── session.py
│   ├── models
│   │   ├── __init__.py
│   │   └── user.py
│   └── schemas
│       ├── __init__.py
│       └── user.py
└── tests
    └── test_api.py
```

Everything below uses these dependencies:

```bash
pip install "fastapi[standard]" sqlalchemy argon2-cffi pytest
```

## Database and Dependency Injection

`get_db` opens one session per request and always closes it, even if the endpoint fails.

```python showLineNumbers title="app/db/session.py"
import os
from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


def get_db() -> Iterator[Session]:
    with SessionLocal() as db:
        yield db
```

```python showLineNumbers title="app/models/user.py"
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(320), unique=True)
    full_name: Mapped[str] = mapped_column(String(200))
    password_hash: Mapped[str] = mapped_column(String(200))
    is_active: Mapped[bool] = mapped_column(default=True)
```

## Request Validation with Pydantic

Use separate models for input and output. `UserCreate` accepts a password; `UserResponse` doesn't have one, so it can't leak.

```python showLineNumbers title="app/schemas/user.py"
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=200)
    password: str = Field(min_length=12, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    is_active: bool
```

## Endpoints and Background Tasks

Three details matter here:

- The endpoints are declared with `def`, not `async def`. The SQLAlchemy session is synchronous, and a blocking call inside `async def` stops the whole event loop. FastAPI runs `def` endpoints in a thread pool.
- `response_model` filters the output, so the password hash never leaves the service.
- The password is hashed with Argon2 before it's stored.

```python showLineNumbers title="app/api/users.py"
from typing import Annotated

from argon2 import PasswordHasher
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse

router = APIRouter(prefix="/users", tags=["users"])
hasher = PasswordHasher()
DB = Annotated[Session, Depends(get_db)]


def send_welcome_email(user_id: int) -> None:
    ...  # runs after the response has been sent


@router.get("/{user_id}", response_model=UserResponse)
def read_user(user_id: int, db: DB):
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("/", response_model=UserResponse, status_code=201)
def create_user(data: UserCreate, background_tasks: BackgroundTasks, db: DB):
    user = User(
        email=data.email,
        full_name=data.full_name,
        password_hash=hasher.hash(data.password),
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already registered")

    background_tasks.add_task(send_welcome_email, user.id)
    return user
```

Background tasks run in the same process as the API: if it restarts, they are lost. For work that must happen, use a queue with its own workers, such as Celery, Dramatiq or arq.

## Middleware for Production

List the origins you trust. Don't combine `allow_origins=["*"]` with `allow_credentials=True`: it lets any website make authenticated requests on behalf of your users.

```python showLineNumbers title="app/core/middleware.py"
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware


def setup_middleware(app: FastAPI) -> None:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["https://app.yourdomain.com"],
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["Authorization", "Content-Type"],
    )
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=["api.yourdomain.com", "localhost", "testserver"],
    )
```

## Error Handling

A single error format makes life easier for whoever consumes the API. The handler is registered for Starlette's `HTTPException`, so it also covers the errors raised by the framework itself, such as a 404 on an unknown route.

```python showLineNumbers title="app/core/errors.py"
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


def setup_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"message": exc.detail, "code": exc.status_code},
            headers=exc.headers,
        )
```

## Putting It Together

```python showLineNumbers title="app/main.py"
from fastapi import FastAPI

from app.api import users
from app.core.errors import setup_error_handlers
from app.core.middleware import setup_middleware

app = FastAPI(title="Users service")
setup_middleware(app)
setup_error_handlers(app)
app.include_router(users.router)
```

The tables themselves should be created by migrations (Alembic), not by the application at startup.

## Testing

The tests replace `get_db` with an in-memory SQLite database, so they don't depend on existing data.

```python showLineNumbers title="tests/test_api.py"
import os

os.environ.setdefault("DATABASE_URL", "sqlite://")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.session import Base, get_db
from app.main import app

USER = {
    "email": "ada@example.com",
    "full_name": "Ada Lovelace",
    "password": "correct horse battery",
}


@pytest.fixture
def client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    TestingSession = sessionmaker(bind=engine)

    def override_get_db():
        with TestingSession() as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_create_and_read_user(client):
    created = client.post("/users/", json=USER)
    assert created.status_code == 201
    assert "password" not in created.text

    response = client.get(f"/users/{created.json()['id']}")
    assert response.status_code == 200
    assert response.json()["email"] == USER["email"]


def test_duplicate_email(client):
    client.post("/users/", json=USER)
    assert client.post("/users/", json=USER).status_code == 409


def test_unknown_user(client):
    response = client.get("/users/999")
    assert response.status_code == 404
    assert response.json() == {"message": "User not found", "code": 404}
```

## Conclusion

FastAPI gives you most of what a small, focused service needs. What makes it production-ready is the rest:

- Separate input and output models, and never return database objects unfiltered
- Hash passwords and restrict CORS to known origins
- Don't block the event loop with synchronous calls
- Return errors in one consistent format
- Test against a database you control

In the next article, we'll look at [how to deploy FastAPI applications with Nginx](/writings/deploying-fastapi-nginx/).
