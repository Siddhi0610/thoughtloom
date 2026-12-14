import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

import psycopg
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from psycopg.rows import dict_row
from pydantic import BaseModel, Field


app = FastAPI(title="Thought Loom Backend API")

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".webm"}
MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB


class TranscriptUpdate(BaseModel):
    user_id: int
    raw_text: str = Field(min_length=1)


class SummaryUpdate(BaseModel):
    user_id: int
    summary: str | None = None
    summary_status: str = Field(pattern="^(pending|done|failed)$")


def open_database():
    """Connect using DATABASE_URL from the environment."""
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise HTTPException(
            status_code=503,
            detail="DATABASE_URL is not configured.",
        )

    try:
        return psycopg.connect(database_url, row_factory=dict_row)
    except psycopg.Error as error:
        raise HTTPException(
            status_code=503,
            detail=f"Database connection failed: {error}",
        ) from error


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/upload", status_code=201)
async def upload_audio(
    user_id: int = Form(...),
    file: UploadFile = File(...),
) -> dict[str, Any]:
    """Save audio locally and create its database thought record."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="A filename is required.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported format. Upload WAV, MP3, or WEBM.",
        )

    saved_path = UPLOAD_DIR / f"{uuid4()}{extension}"
    total_size = 0

    try:
        with saved_path.open("wb") as destination:
            while chunk := await file.read(1024 * 1024):
                total_size += len(chunk)
                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="Audio file exceeds the 25 MB limit.",
                    )
                destination.write(chunk)
    except HTTPException:
        saved_path.unlink(missing_ok=True)
        raise
    finally:
        await file.close()

    # The schema requires raw_text. It starts empty until transcription
    # supplies the transcript through PATCH /thoughts/{id}/transcript.
    try:
        with open_database() as connection:
            thought = connection.execute(
                """
                INSERT INTO thought (user_id, raw_text, summary_status)
                VALUES (%s, '', 'pending')
                RETURNING id, user_id, raw_text, summary, summary_status,
                          created_at, updated_at
                """,
                (user_id,),
            ).fetchone()
    except psycopg.errors.ForeignKeyViolation as error:
        saved_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=404,
            detail="That user_id does not exist in the users table.",
        ) from error
    except psycopg.Error as error:
        saved_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=500,
            detail=f"Could not save the thought: {error}",
        ) from error

    # audio_path is returned to the caller, but the provided schema has no
    # column for it, so this path is not persisted in PostgreSQL.
    return {
        **dict(thought),
        "original_filename": file.filename,
        "audio_path": str(saved_path),
    }


@app.patch("/thoughts/{thought_id}/transcript")
def save_transcript(
    thought_id: int,
    update: TranscriptUpdate,
) -> dict[str, Any]:
    """Store transcript text once the transcription component provides it."""
    try:
        with open_database() as connection:
            thought = connection.execute(
                """
                UPDATE thought
                SET raw_text = %s
                WHERE id = %s AND user_id = %s
                RETURNING id, user_id, raw_text, summary, summary_status,
                          created_at, updated_at
                """,
                (update.raw_text.strip(), thought_id, update.user_id),
            ).fetchone()
    except psycopg.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not save the transcript: {error}",
        ) from error

    if thought is None:
        raise HTTPException(status_code=404, detail="Thought not found.")

    return dict(thought)


@app.patch("/thoughts/{thought_id}/summary")
def save_summary(
    thought_id: int,
    update: SummaryUpdate,
) -> dict[str, Any]:
    """Store a generated summary and its pending/done/failed status."""
    try:
        with open_database() as connection:
            thought = connection.execute(
                """
                UPDATE thought
                SET summary = %s, summary_status = %s
                WHERE id = %s AND user_id = %s
                RETURNING id, user_id, raw_text, summary, summary_status,
                          created_at, updated_at
                """,
                (
                    update.summary,
                    update.summary_status,
                    thought_id,
                    update.user_id,
                ),
            ).fetchone()
    except psycopg.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not save the summary: {error}",
        ) from error

    if thought is None:
        raise HTTPException(status_code=404, detail="Thought not found.")

    return dict(thought)


@app.get("/thoughts")
def list_thoughts(user_id: int) -> dict[str, list[dict[str, Any]]]:
    """List database thoughts for one user."""
    try:
        with open_database() as connection:
            rows = connection.execute(
                """
                SELECT id, user_id, raw_text, summary, summary_status,
                       created_at, updated_at
                FROM thought
                WHERE user_id = %s
                ORDER BY created_at DESC
                """,
                (user_id,),
            ).fetchall()
    except psycopg.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not list thoughts: {error}",
        ) from error

    return {"thoughts": [dict(row) for row in rows]}


@app.get("/thoughts/{thought_id}")
def get_thought(thought_id: int, user_id: int) -> dict[str, Any]:
    """Fetch one database thought belonging to the requested user."""
    try:
        with open_database() as connection:
            thought = connection.execute(
                """
                SELECT id, user_id, raw_text, summary, summary_status,
                       created_at, updated_at
                FROM thought
                WHERE id = %s AND user_id = %s
                """,
                (thought_id, user_id),
            ).fetchone()
    except psycopg.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not fetch thought: {error}",
        ) from error

    if thought is None:
        raise HTTPException(status_code=404, detail="Thought not found.")

    return dict(thought)