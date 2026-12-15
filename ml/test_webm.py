import sys
from faster_whisper import WhisperModel

audio_file = sys.argv[1]  # the file path is passed on the command line

print("Loading model...")
model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)

print("Transcribing:", audio_file)
segments, info = model.transcribe(
    audio_file,
    language=None,
    task="transcribe",
    beam_size=5,
    vad_filter=True,
    condition_on_previous_text=False,
)

segments = list(segments)
print("\nDetected language:", info.language)
print("Duration:", round(info.duration, 1), "seconds")
print("\nTranscription:")
if segments:
    for s in segments:
        print(s.text)
else:
    print("No speech detected.")