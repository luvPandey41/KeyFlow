
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timezone
import json
import mimetypes
import re

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from pipeline import process_song


# --------------------------------------------------
# PATHS AND CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

UPLOAD_DIR = BASE_DIR / "uploads"
OUTPUT_DIR = BASE_DIR / "output"
TRANSCRIPTION_DIR = OUTPUT_DIR / "transcriptions"
SONG_JSON_DIR = BASE_DIR / "output" / "songs"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
TRANSCRIPTION_DIR.mkdir(parents=True, exist_ok=True)
SONG_JSON_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".flac", ".ogg"}
MAX_FILE_SIZE = 50 * 1024 * 1024

jobs = {}


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="KeyFlow API",
    description="Backend API for the KeyFlow AI Typing Game",
    version="0.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# GENERAL ENDPOINTS
# --------------------------------------------------

@app.get("/")
async def root():
    return {
        "message": "Welcome to the KeyFlow API!",
        "version": "0.2.0"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


# --------------------------------------------------
# SONG UPLOAD AND PROCESSING
# --------------------------------------------------

@app.post("/songs/upload")
async def upload_song(
    file: UploadFile = File(...),
    title: str = "",
    artist: str = ""
):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format."
        )

    song_id = str(uuid4())
    saved_filename = f"{song_id}{extension}"
    file_path = UPLOAD_DIR / saved_filename

    total_size = 0

    try:
        with file_path.open("wb") as buffer:

            while chunk := await file.read(1024 * 1024):

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File exceeds the 50 MB upload limit."
                    )

                buffer.write(chunk)

    except Exception:
        file_path.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    # Generate a readable title if none was supplied.
    if not title:
        title = Path(file.filename).stem.replace("-", " ").replace("_", " ").title()

    if not artist:
        artist = "Unknown Artist"

    jobs[song_id] = {
        "song_id": song_id,
        "status": "processing",
        "filename": file.filename,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    try:

        song_data = process_song(
            audio_file=file_path,
            title=title,
            artist=artist,
            song_id=song_id
        )

        jobs[song_id]["status"] = "completed"

        return {
            "message": "Song processed successfully.",
            "song_id": song_id,
            "status": "completed",
            "song": song_data
        }

    except Exception as error:

        jobs[song_id]["status"] = "failed"
        jobs[song_id]["error"] = str(error)

        raise HTTPException(
            status_code=500,
            detail=f"Song processing failed: {error}"
        )


# --------------------------------------------------
# JOB STATUS
# --------------------------------------------------

@app.get("/songs/status/{song_id}")
async def get_song_status(song_id: str):

    job = jobs.get(song_id)

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Song/job not found."
        )

    return job


# --------------------------------------------------
# SONG RETRIEVAL
# --------------------------------------------------

def get_song_json_path(song_id):
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", song_id):
        raise HTTPException(status_code=400, detail="Invalid song ID.")

    song_json_path = SONG_JSON_DIR / f"{song_id}.json"

    if not song_json_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Song JSON not found for ID: {song_id}"
        )

    return song_json_path


@app.get("/songs/{song_id}")
async def get_song(song_id: str):

    json_path = get_song_json_path(song_id)

    with open(json_path, "r", encoding="utf-8") as file:
        song_data = json.load(file)

    song_data["audio_url"] = f"/api/songs/{song_id}/audio"

    return song_data


@app.get("/songs/{song_id}/audio")
async def get_song_audio(song_id: str):

    json_path = get_song_json_path(song_id)

    with open(json_path, "r", encoding="utf-8") as file:
        song_data = json.load(file)

    audio_filename = Path(song_data["audio_file"]).name
    audio_path = UPLOAD_DIR / audio_filename

    if not audio_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Audio file not found."
        )

    media_type = mimetypes.guess_type(audio_filename)[0]

    return FileResponse(
        audio_path,
        media_type=media_type or "application/octet-stream"
    )
