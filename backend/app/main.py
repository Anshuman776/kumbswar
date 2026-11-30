"""Service for the future user and admin portals. Deployed separately from the website."""

import psycopg
from fastapi import APIRouter, Depends, FastAPI, HTTPException

from .config import settings
from .security import require_service_token

app = FastAPI(title="Kumbheshwar Dham API", docs_url=None, redoc_url=None, openapi_url=None)

# Every future module router is attached here, so nothing can be exposed without authentication.
api = APIRouter(prefix="/v1", dependencies=[Depends(require_service_token)])


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@api.get("/ready")
def ready() -> dict[str, str]:
    if not settings.database_url:
        raise HTTPException(status_code=503, detail="Database not configured")
    try:
        with psycopg.connect(settings.database_url, connect_timeout=5) as conn:
            conn.execute("SELECT 1")
    except psycopg.Error:
        raise HTTPException(status_code=503, detail="Database unavailable") from None
    return {"status": "ready"}


app.include_router(api)
