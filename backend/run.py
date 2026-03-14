"""
Entry point for running the server directly.

    python run.py

This is equivalent to:
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

Use this file for development.  For production, run uvicorn directly
without --reload and behind a process manager (e.g. gunicorn + uvicorn workers).
"""

import uvicorn
from app.config import settings

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host=settings.app_host,
        port=settings.app_port,
        # Auto-reload watches for file changes (development only)
        reload=settings.app_env == "development",
        log_level="debug" if settings.app_debug else "info",
    )
