
from faster_whisper import WhisperModel

print("Loading...")

# Use a multilingual model
model = WhisperModel(
    "small",
    device="cpu",
    compute_type="int8",
    cpu_threads=4
)

audio_file = "recording.wav"

print("\nProcessing audio...")

segments, info = model.transcribe(
    audio_file,
    language=None,                    # Automatic language detection
    task="transcribe",
    beam_size=5,
    temperature=0.0,
    vad_filter=True,
    condition_on_previous_text=False,
    multilingual=True,
    language_detection_segments=3
)

# Collect transcription
segments = list(segments)

print("\nDetected language:", info.language)
print(
    "Language confidence:",
    round(info.language_probability * 100, 2),
    "%"
)

print("\nTranscription:")

if segments:
    for segment in segments:
        print(segment.text)
else:
    print("No speech detected. Try again.")

print("\nTranscription completed!")
