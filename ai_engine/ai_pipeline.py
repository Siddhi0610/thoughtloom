from .summary_generator import generate_summary
from .title_generator import generate_title
from .classification_engine import classify_transcript


def process_transcript(transcript: str) -> dict:
    """
    Processes a transcript using all three AI functionalities.

    Returns:
        dict: Generated title, summary and classification.
    """

    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")

    summary = generate_summary(transcript)

    title = generate_title(transcript)

    classification = classify_transcript(transcript)

    return {
        "title": title,
        "summary": summary,
        "classification": classification
    }