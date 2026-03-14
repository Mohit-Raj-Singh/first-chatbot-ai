"""
Database setup using SQLAlchemy 2.0 (async engine + session factory).

How it works
────────────
1. `engine`            – a single async engine shared for the whole process.
2. `AsyncSessionLocal` – a session factory; call it to get a new session.
3. `get_db()`          – FastAPI dependency that opens a session per request,
                         yields it to the route handler, then closes it.
4. `Base`              – all ORM models inherit from this declarative base.
5. `create_tables()`   – called on startup; creates any missing tables from the
                         ORM models automatically (like Sequelize's sync()).
                         Safe to call every time — skips tables that already exist.
"""

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase

from app.config import settings


# ── Engine ────────────────────────────────────────────────────────────────────
# `echo=True` logs every SQL statement in development — set APP_DEBUG=false
# in .env to silence it.
engine = create_async_engine(
    settings.database_url,
    echo=settings.app_debug,
    pool_size=10,
    max_overflow=20,
)

# ── Session factory ───────────────────────────────────────────────────────────
# expire_on_commit=False prevents SQLAlchemy from expiring loaded attributes
# after a commit, which would cause extra SELECT queries in async code.
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── Declarative base ──────────────────────────────────────────────────────────
class Base(DeclarativeBase):
    """
    Parent class for every ORM model in this project.

    Define a model like this:

        from app.database import Base

        class User(Base):
            __tablename__ = "users"
            id: Mapped[int] = mapped_column(primary_key=True)
            name: Mapped[str] = mapped_column(String(100))
    """
    pass


# ── FastAPI dependency ────────────────────────────────────────────────────────
async def get_db() -> AsyncSession:
    """
    Yield an async database session for the duration of one HTTP request.

    Usage in a route:
        @router.get("/items")
        async def list_items(db: AsyncSession = Depends(get_db)):
            ...
    """
    async with AsyncSessionLocal() as session:
        yield session


# ── Auto table creation (replaces migrations for local dev) ───────────────────
async def create_tables() -> None:
    """
    Create all tables that don't exist yet, based on the ORM models.

    This is the SQLAlchemy equivalent of Sequelize's `sync()`.
    - Tables that already exist are left untouched (checkfirst=True by default).
    - Called once at application startup via main.py's lifespan hook.
    - For production use proper migrations (Alembic) instead.
    """
    # `begin()` opens a connection and commits/rolls back automatically.
    async with engine.begin() as conn:
        # run_sync wraps the synchronous create_all in an async context.
        await conn.run_sync(Base.metadata.create_all)
