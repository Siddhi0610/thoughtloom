# Thought Loom Backend API

FastAPI backend for uploading audio and managing thought records stored in PostgreSQL.

## Current features

- `GET /health` checks whether the API is running.
- `POST /upload` accepts WAV, MP3, or WEBM files up to 25 MB, saves the audio locally, and creates a `thought` row.
- `PATCH /thoughts/{thought_id}/transcript` saves transcript text to `thought.raw_text`.
- `PATCH /thoughts/{thought_id}/summary` saves the summary and its status.
- `GET /thoughts?user_id={id}` lists thoughts belonging to a user.
- `GET /thoughts/{thought_id}?user_id={id}` fetches one thought belonging to a user.

The API currently accepts `user_id` directly. Authentication is not implemented.

## Requirements

- Python
- PostgreSQL
- The Thought Loom database schema applied to your PostgreSQL database

## Setup

Run these commands in PowerShell from the repository root:

```powershell
rtk python -m venv .venv
.\.venv\Scripts\Activate.ps1
rtk python -m pip install -r .\backend\requirements.txt
```

Set `DATABASE_URL` to your PostgreSQL connection string:

```powershell
$env:DATABASE_URL = "postgresql://USERNAME:PASSWORD@HOST:5432/DATABASE"
```

Replace the placeholders with the connection details for your database. Keep credentials private; do not commit them to Git.

Start the API from the repository root:

```powershell
rtk python -m uvicorn backend.main:app --reload
```

Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for interactive API documentation.

## API usage

### Check API health

```http
GET /health
```

Example response:

```json
{
  "status": "ok"
}
```

### Upload audio

Send a `multipart/form-data` request to:

```http
POST /upload
```

Form fields:

- `user_id`: ID of an existing row in `users`
- `file`: WAV, MP3, or WEBM audio file, maximum 25 MB

The endpoint saves the file under `uploads/` and creates a `thought` row with empty `raw_text` and `summary_status: "pending"`.

The current database schema has no audio-path column. The API returns the local `audio_path`, but PostgreSQL does not retain it.

### Save a transcript

```http
PATCH /thoughts/{thought_id}/transcript
Content-Type: application/json
```

Request body:

```json
{
  "user_id": 1,
  "raw_text": "The transcript text goes here."
}
```

The `user_id` must match the owner of the thought.

### Save a summary

```http
PATCH /thoughts/{thought_id}/summary
Content-Type: application/json
```

Request body:

```json
{
  "user_id": 1,
  "summary": "A concise summary of the thought.",
  "summary_status": "done"
}
```

Allowed `summary_status` values are `pending`, `done`, and `failed`.

### List a user's thoughts

```http
GET /thoughts?user_id=1
```

### Get one thought

```http
GET /thoughts/{thought_id}?user_id=1
```

The API returns `404` if the thought does not exist or does not belong to that user.

## Current limitations

- Audio is stored locally; it is not uploaded to S3 or another object-storage service.
- Audio files are not linked to database rows because the current schema has no audio-path or audio-URL column.
- Speech-to-text and summary generation are not triggered automatically by `/upload`.
- Thought records require an existing `users` row.
- Authentication and authorization are not implemented; endpoints currently receive `user_id` from the request.
- Bucket and bucket-link endpoints are not implemented.