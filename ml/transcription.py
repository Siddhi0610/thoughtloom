import threading

from faster_whisper import WhisperModel

_model = None
_model_lock = threading.Lock()   # protects loading the model
_run_lock = threading.Lock()     # only one transcription at a time


def _get_model() -> WhisperModel:
    """Load the Whisper model the first time it's needed, then reuse it."""
    global _model
    with _model_lock:
        if _model is None:
            print("Loading Whisper model...")
            _model = WhisperModel(
                "small",
                device="cpu",
                compute_type="int8",
                cpu_threads=4,
            )
    return _model


def transcribe_audio(audio_path: str) -> dict:
    """
    Transcribe an audio file (wav, mp3, webm).
    Returns {"text": str, "language": str, "duration": float}.
    Raises an exception if the file can't be read.
    """
    model = _get_model()

    with _run_lock:
        segments, info = model.transcribe(
            audio_path,
            language=None,                # automatic language detection
            task="transcribe",
            beam_size=5,
            temperature=0.0,
            vad_filter=True,
            condition_on_previous_text=False,
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()

    return {
        "text": text,
        "language": info.language,
        "duration": round(info.duration, 1),
    }