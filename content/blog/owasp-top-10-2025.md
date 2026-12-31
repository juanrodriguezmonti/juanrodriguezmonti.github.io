---
title: "OWASP Top 10 2025: What Changed and How to Secure Your Web Applications"
date: "2025-05-20"
updated: "2026-12-31"
description: "The ten categories of the OWASP Top 10:2025, what changed since 2021, and practical Python examples for each one"
---

*Updated in December 2026. I first wrote this post before OWASP published the 2025 edition, and its list didn't match the final one. This version follows the official categories.*

The [OWASP Top 10:2025](https://owasp.org/Top10/2025/) is the eighth edition of the best-known list of web application security risks. There are two new categories, one was merged into another, and the order changed:

| 2025 | Category | Since 2021 |
| --- | --- | --- |
| A01 | Broken Access Control | Still #1, now includes SSRF |
| A02 | Security Misconfiguration | Up from #5 |
| A03 | Software Supply Chain Failures | New, expands "Vulnerable and Outdated Components" |
| A04 | Cryptographic Failures | Down from #2 |
| A05 | Injection | Down from #3 |
| A06 | Insecure Design | Down from #4 |
| A07 | Authentication Failures | Same position, shorter name |
| A08 | Software or Data Integrity Failures | Same position |
| A09 | Security Logging and Alerting Failures | Same position, now stresses alerting |
| A10 | Mishandling of Exceptional Conditions | New |

Let's go through them with examples in Python and FastAPI.

## A01: Broken Access Control

Users can act outside their permissions. According to OWASP, 3.73% of the applications tested had a weakness of this kind. The classic case is changing an ID in the URL to read someone else's data:

```python showLineNumbers title="app/api/users.py"
# BAD: any logged-in user can read the data of any other
@app.get("/bad/users/{user_id}/data")
async def get_user_data_insecure(user_id: int, current_user: CurrentUser):
    return await db.get_user_data(user_id)


# GOOD: check the permission over that specific object
@app.get("/users/{user_id}/data")
async def get_user_data(user_id: int, current_user: CurrentUser):
    if current_user.id != user_id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Access denied")
    return await db.get_user_data(user_id)
```

Server-Side Request Forgery (SSRF), a category of its own in 2021, is now part of this one. It happens when an attacker makes your server request an internal address. Comparing the host name with a list of forbidden words isn't enough, because any domain can resolve to a private IP. If you know which hosts you need, allow only those:

```python showLineNumbers title="app/security/ssrf.py"
from urllib.parse import urlsplit

import httpx

ALLOWED_HOSTS = {"api.partner.com", "images.partner.com"}


async def fetch_external_resource(url: str) -> bytes:
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname not in ALLOWED_HOSTS:
        raise ValueError("URL not allowed")

    # A redirect could leave the allowed hosts, so they are not followed
    async with httpx.AsyncClient(follow_redirects=False, timeout=5) as client:
        response = await client.get(url)
        response.raise_for_status()
        return response.content
```

If users can enter any URL, send those requests through a proxy with no access to your internal network.

## A02: Security Misconfiguration

Default credentials, debug mode in production, public storage buckets, permissive CORS. It climbed to second place because more and more behavior depends on configuration.

```python showLineNumbers title="app/main.py"
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

IS_PRODUCTION = os.environ.get("APP_ENV", "production") == "production"

app = FastAPI(
    debug=not IS_PRODUCTION,
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://app.yourdomain.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)
```

Notice the default: if someone forgets to set `APP_ENV`, the application starts in its safest mode. Hiding the API schema only reduces exposure; it doesn't replace access control.

## A03: Software Supply Chain Failures

This one goes beyond outdated libraries. It covers everything involved in building and distributing your software: dependencies, CI systems, build tools and registries. It was the community's top concern in the OWASP survey.

```yaml showLineNumbers title=".github/workflows/security-scan.yml"
name: Dependency scan

on:
  push:
    branches: [main]
  schedule:
    - cron: "0 6 * * *"

permissions:
  contents: read

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.13"
      - run: pip install pip-audit
      - run: pip-audit -r requirements.txt --require-hashes
```

What helps most:

- Pin versions with hashes (`pip-compile --generate-hashes`, `uv lock`), so a package replaced in the registry doesn't get installed
- Pin third-party GitHub Actions to a commit SHA, never to a branch such as `master`
- Give the CI token the minimum permissions
- Keep an inventory (SBOM) of what you deploy

## A04: Cryptographic Failures

Sensitive data without encryption, old algorithms, keys in the code. Use high-level libraries, and don't use the same tool for two different problems: passwords are hashed, data is encrypted.

```python showLineNumbers title="app/security/crypto.py"
import os

from cryptography.fernet import Fernet, MultiFernet

# Newest key first: it encrypts, and the old ones can still decrypt.
# Create one with Fernet.generate_key() and keep it in a secrets manager.
keys = [Fernet(key) for key in os.environ["DATA_KEYS"].split(",")]
fernet = MultiFernet(keys)


def encrypt_sensitive_data(data: str) -> bytes:
    return fernet.encrypt(data.encode())


def decrypt_sensitive_data(token: bytes) -> str:
    return fernet.decrypt(token).decode()
```

## A05: Injection

SQL, operating system commands, and also Cross-Site Scripting (XSS), which belongs here since 2021. The rule is always the same: never build an instruction by concatenating user data.

```python showLineNumbers title="app/db/queries.py"
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession


# BAD: the name can change the query
async def get_users_insecure(db: AsyncSession, name: str):
    query = f"SELECT id, name FROM users WHERE name LIKE '%{name}%'"
    return (await db.execute(text(query))).all()


# GOOD: the name travels as a parameter
async def get_users(db: AsyncSession, name: str):
    query = text("SELECT id, name FROM users WHERE name LIKE :pattern")
    return (await db.execute(query, {"pattern": f"%{name}%"})).all()
```

## A06: Insecure Design

A perfect implementation can't fix a bad design. If password recovery relies on "your first pet's name", or if a checkout accepts the price sent by the browser, there's no patch: the design has to change.

```python showLineNumbers title="app/api/checkout.py"
class CheckoutItem(BaseModel):
    product_id: int
    quantity: int = Field(ge=1, le=20)
    # There's no price here: the client doesn't get to decide it


@app.post("/checkout")
async def checkout(items: list[CheckoutItem], current_user: CurrentUser):
    prices = await db.get_prices([item.product_id for item in items])
    total = sum(prices[item.product_id] * item.quantity for item in items)
    return await db.create_order(current_user.id, items, total)
```

Threat modeling helps here. Before writing the feature, ask how somebody would abuse it.

## A07: Authentication Failures

Weak passwords, credential stuffing, sessions that never expire, missing multi-factor authentication. Two frequent mistakes in the code are answering differently when the user doesn't exist, and forgetting that `argon2` raises an exception, instead of returning `False`, when the password is wrong.

```python showLineNumbers title="app/auth/service.py"
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from pyotp import TOTP

ph = PasswordHasher()
DUMMY_HASH = ph.hash("used only to spend the same time")


class InvalidCredentials(Exception):
    pass


async def authenticate(email: str, password: str, mfa_code: str) -> User:
    user = await db.get_user_by_email(email)

    try:
        ph.verify(user.password_hash if user else DUMMY_HASH, password)
    except VerifyMismatchError:
        raise InvalidCredentials from None

    if user is None or not TOTP(user.mfa_secret).verify(mfa_code):
        raise InvalidCredentials

    return user
```

Add a limit of attempts per account and per IP, and reject a TOTP code that was already used. If you can choose, passkeys resist phishing and TOTP codes don't.

## A08: Software or Data Integrity Failures

Trusting code or data without checking where it comes from: unsigned updates, insecure deserialization, webhooks that anyone can forge.

```python showLineNumbers title="app/security/webhooks.py"
import hashlib
import hmac


def verify_webhook(body: bytes, signature: str, secret: bytes) -> bool:
    expected = hmac.new(secret, body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)
```

`compare_digest` takes constant time, so the comparison doesn't reveal how many characters were right. And never use `pickle.loads` with data that comes from outside: it can run code.

## A09: Security Logging and Alerting Failures

The new name makes the point: a log nobody looks at doesn't stop an attack.

```python showLineNumbers title="app/logging/security.py"
import structlog

logger = structlog.get_logger("security")


def log_failed_login(user_id: str | None, ip_address: str) -> None:
    logger.warning(
        "failed_login",
        user_id=user_id,
        ip_address=ip_address,
    )
```

Record logins, access denials and permission changes. Leave out passwords, tokens and session IDs. Then define the alerts: for example, 50 failed logins from one IP in five minutes.

## A10: Mishandling of Exceptional Conditions

The other new category. It groups what goes wrong when something unexpected happens: errors that reveal internal details, transactions left halfway, and controls that *fail open*, letting the request through when the check couldn't be made.

```python showLineNumbers title="app/security/permissions.py"
# BAD: if the permissions service is down, everybody gets in
async def can_access_insecure(user_id: int, resource: str) -> bool:
    try:
        return await permissions.check(user_id, resource)
    except Exception:
        return True


# GOOD: when in doubt, deny, and leave a record
async def can_access(user_id: int, resource: str) -> bool:
    try:
        return await permissions.check(user_id, resource)
    except Exception:
        logger.exception("permission_check_failed", resource=resource)
        return False
```

## What About AI?

There's no category for AI in this Top 10. If your application uses language models, OWASP maintains a separate list, the [Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/), which covers prompt injection among other risks. It adds to this one and doesn't replace it: a chatbot with access to your database still needs access control.

## Conclusion

If I had to choose where to start, it would be this:

- Check permissions on every object, on the server
- Review configuration as carefully as code
- Know what's in your supply chain, and pin it
- When something fails, fail closed
- Make sure someone gets the alert

The Top 10 is an awareness document, not a complete checklist. For that, OWASP has the [Application Security Verification Standard (ASVS)](https://owasp.org/www-project-application-security-verification-standard/).
