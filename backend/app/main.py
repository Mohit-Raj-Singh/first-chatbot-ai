"""
FastAPI application factory.

Startup sequence
────────────────
1. FastAPI app is created with metadata (title, version, docs URL).
2. CORS middleware is added so the frontend can call the API.
3. All routers are registered under their prefixes.
4. The `lifespan` context manager runs on startup/shutdown:
   - startup : verifies the DB is reachable, then logs "ready".
   - shutdown: disposes the connection pool cleanly.

Running
───────
    uvicorn app.main:app --reload          # development
    uvicorn app.main:app --host 0.0.0.0    # production (via run.py)

Interactive docs are available at:
    http://localhost:8000/docs   (Swagger UI)
    http://localhost:8000/redoc  (ReDoc)
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, create_tables
import app.models  # noqa: F401 — ensures all models are registered on Base.metadata
from app.routers import health, chat

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.DEBUG if settings.app_debug else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


# ── Lifespan (startup / shutdown hooks) ──────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Code before `yield` runs on startup.
    Code after `yield` runs on shutdown.
    """
    # ── Startup ──
    logger.info("Starting %s [env=%s]", settings.app_name, settings.app_env)
    logger.info("Creating tables if they don't exist...")
    await create_tables()    # auto-creates any missing tables (like Sequelize sync)
    logger.info("Database ready")
    logger.info("Server is ready")

    yield  # ← application runs here

    # ── Shutdown ──
    logger.info("Shutting down — disposing DB connection pool")
    await engine.dispose()


# ── Application instance ──────────────────────────────────────────────────────
app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description=(
        "REST API for the First Chatbot. "
        "Manages conversations and messages, ready to be wired up to an LLM."
    ),
    # Interactive docs are only exposed in non-production environments
    docs_url="/docs" if settings.app_env != "production" else None,
    redoc_url="/redoc" if settings.app_env != "production" else None,
    lifespan=lifespan,
)


# ── Middleware ────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routers ───────────────────────────────────────────────────────────────────
# Each router is a mini-FastAPI that handles a slice of the URL space.
app.include_router(health.router)           # GET /health, GET /health/db
app.include_router(chat.router)             # /conversations/...


# ── Root ──────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Root"], summary="API root")
async def root():
    """Confirm the API is running and point to the docs."""
    return {
        "message": f"Welcome to {settings.app_name}",
        "docs": "/docs",
    }
