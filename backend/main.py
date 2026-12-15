from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

from fastapi import BackgroundTasks, FastAPI, File, HTTPException, UploadFile

from ml.transcription import transcribe_audio
from fastapi.middleware.cors import CORSMiddleware
from ai_engine.ai_pipeline import process_transcript


app = FastAPI(title="Thought Loom Backend API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".webm"}
MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB

# Temporary storage records k liye. Replace this with the database.
thoughts: dict[str, dict[str, Any]] = {}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

def run_transcription(thought_id: str) -> None:
    """Runs in the background after the upload response is sent."""
    thought = thoughts.get(thought_id)
    if thought is None:
        return

    # Step A: speech to text
    thought["status"] = "transcribing"
    try:
        result = transcribe_audio(thought["audio_path"])
    except Exception as exc:
        thought["status"] = "failed"
        thought["error"] = f"Transcription error: {exc}"
        return

    if not result["text"]:
        thought["status"] = "failed"
        thought["error"] = "No speech was detected."
        return

    thought["transcript"] = result["text"]
    thought["language"] = result["language"]
    thought["duration"] = result["duration"]

    # Step B: AI title, summary, category
    thought["status"] = "analyzing"
    try:
        ai = process_transcript(result["text"])
        thought["title"] = ai.get("title")
        thought["summary"] = ai.get("summary")
        thought["classification"] = ai.get("classification")
        thought["status"] = "done"
    except Exception as exc:
        # The transcript is still valid, so don't lose it
        thought["status"] = "ai_failed"
        thought["error"] = f"AI error: {exc}"


@app.post("/upload", status_code=202)
async def upload_audio(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
 ) -> dict[str, Any]:
    if not file.filename:
        raise HTTPException(status_code=400, detail="A filename is required.")

    extension = Path(file.filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail="Unsupported format. Upload WAV, MP3, or WEBM.",
        )

    thought_id = str(uuid4())
    saved_path = UPLOAD_DIR / f"{thought_id}{extension}"
    total_size = 0

    try:
        with saved_path.open("wb") as destination:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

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

    thought = {
        "id": thought_id,
        "original_filename": file.filename,
        "audio_path": str(saved_path),
        "status": "uploaded",
        "transcript": None,
        "title": None,
        "summary": None,
        "classification": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    thoughts[thought_id] = thought

    # TODO: Save this record through Aashutosh's database integration.

    background_tasks.add_task(run_transcription, thought_id)

    return thought


@app.get("/thoughts")
def list_thoughts() -> dict[str, list[dict[str, Any]]]:
    return {"thoughts": list(thoughts.values())}


@app.get("/thoughts/{thought_id}")
def get_thought(thought_id: str) -> dict[str, Any]:
    thought = thoughts.get(thought_id)

    if thought is None:
        raise HTTPException(status_code=404, detail="Thought not found.")

    return thought