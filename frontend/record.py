import queue

import numpy as np
import sounddevice as sd
from scipy.io.wavfile import write

SAMPLE_RATE = 16000          # Whisper works with 16 kHz audio
OUTPUT_FILE = "recording.wav"

SILENCE_THRESHOLD = 0.01     # volume below this counts as silence
SILENCE_SECONDS = 2.0        # stop after this much silence once you have spoken
NO_SPEECH_TIMEOUT = 10       # give up if nobody speaks within this many seconds
MAX_SECONDS = 120            # safety limit for very long recordings
BLOCK_SECONDS = 0.1          # how often the volume is checked
DEBUG = False                # set to True to see the live volume level

audio_queue = queue.Queue()


def callback(indata, frames, time_info, status):
    audio_queue.put(indata.copy())


def record_until_silence():
    frames = []
    heard_speech = False
    silent_time = 0.0
    elapsed = 0.0

    print("Listening... speak now. Recording stops after "
          f"{SILENCE_SECONDS:.0f} seconds of silence (or press Ctrl+C to stop).")

    try:
        with sd.InputStream(samplerate=SAMPLE_RATE, channels=1, dtype="float32",
                            blocksize=int(SAMPLE_RATE * BLOCK_SECONDS),
                            callback=callback):
            while True:
                block = audio_queue.get()
                frames.append(block)
                elapsed += BLOCK_SECONDS

                level = float(np.sqrt(np.mean(block ** 2)))
                if DEBUG:
                    print(f"level: {level:.4f}", end="\r")

                if level > SILENCE_THRESHOLD:
                    heard_speech = True
                    silent_time = 0.0
                elif heard_speech:
                    silent_time += BLOCK_SECONDS

                if heard_speech and silent_time >= SILENCE_SECONDS:
                    print("\nSilence detected. Stopping.")
                    break
                if not heard_speech and elapsed >= NO_SPEECH_TIMEOUT:
                    print("\nNo speech detected. Please try again.")
                    return False
                if elapsed >= MAX_SECONDS:
                    print("\nMaximum recording length reached. Stopping.")
                    break
    except KeyboardInterrupt:
        print("\nStopped manually.")

    if not frames or not heard_speech:
        return False

    audio = np.clip(np.concatenate(frames), -1.0, 1.0)
    write(OUTPUT_FILE, SAMPLE_RATE, (audio * 32767).astype(np.int16))
    print(f"Saved {OUTPUT_FILE} ({len(audio) / SAMPLE_RATE:.1f} seconds)")
    return True


if __name__ == "__main__":
    input("Press Enter to start recording...")
    record_until_silence()