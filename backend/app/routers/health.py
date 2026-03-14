"""
Health-check router.

GET /health  – lightweight liveness probe (no DB call)
GET /health/db – readiness probe that verifies the DB is reachable

These endpoints are useful for:
  - Docker / Kubernetes health probes
  - Load balancer readiness checks
  - Quick sanity checks during development
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

from app.database import get_db
from app.config import settings

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", summary="Liveness check")
async def health_check():
    """
    Returns 200 OK if the server process is running.
    Does NOT touch the database — use /health/db for that.
    """
    return {
        "status": "ok",
        "app": settings.app_name,
        "env": settings.app_env,
    }


@router.get("/db", summary="Database readiness check")
async def db_health_check(db: AsyncSession = Depends(get_db)):
    """
    Returns 200 OK if the server can reach PostgreSQL.
    Returns 500 if the database is down (FastAPI propagates the exception).
    """
    await db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}
