import os

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import engine, Base, get_db
from app.api.api_router import api_router

# Create all database tables (development convenience; Alembic used for migrations)
Base.metadata.create_all(bind=engine)


def _ensure_sqlite_columns():
    """Safely add columns introduced after initial SQLite table creation."""
    try:
        with engine.connect() as conn:
            cols = [row[1] for row in conn.execute(text("PRAGMA table_info(conversations)")).fetchall()]
            if cols and "listing_id" not in cols:
                conn.execute(text("ALTER TABLE conversations ADD COLUMN listing_id INTEGER"))
            if cols and "listing_title" not in cols:
                conn.execute(text("ALTER TABLE conversations ADD COLUMN listing_title VARCHAR(255)"))

            msg_cols = [row[1] for row in conn.execute(text("PRAGMA table_info(messages)")).fetchall()]
            if msg_cols:
                if "attachment_url" not in msg_cols:
                    conn.execute(text("ALTER TABLE messages ADD COLUMN attachment_url VARCHAR(500)"))
                if "attachment_type" not in msg_cols:
                    conn.execute(text("ALTER TABLE messages ADD COLUMN attachment_type VARCHAR(50)"))
                if "attachment_name" not in msg_cols:
                    conn.execute(text("ALTER TABLE messages ADD COLUMN attachment_name VARCHAR(255)"))
                if "is_edited" not in msg_cols:
                    conn.execute(text("ALTER TABLE messages ADD COLUMN is_edited BOOLEAN DEFAULT 0 NOT NULL"))
            conn.commit()
    except Exception:
        pass


_ensure_sqlite_columns()

app = FastAPI(title="ShareKaro API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images locally during development
os.makedirs(settings.local_storage_path, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.local_storage_path), name="uploads")

# Include API routes
app.include_router(api_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "app": settings.app_name, "env": settings.app_env}


@app.get("/")
def root():
    return {"message": "Welcome to ShareKaro API", "docs": "/docs"}
