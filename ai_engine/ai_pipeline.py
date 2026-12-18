from .summary_generator import generate_summary
from .title_generator import generate_title
from .classification_engine import classify_transcript
from .recommendation import recommend_bucket


def process_transcript(
    transcript: str,
    existing_buckets=None
) -> dict:
    """
    Processes a transcript using all three AI functionalities.

    Returns:
        dict: Generated title, summary, classification,
        and optional bucket recommendation.
    """

    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")

    summary = generate_summary(transcript)

    title = generate_title(transcript)

    classification = classify_transcript(transcript)

    result = {
        "title": title,
        "summary": summary,
        "classification": classification
    }

    if classification == "Other":
        result["bucket_recommendation"] = recommend_bucket(
            transcript,
            existing_buckets
        )

    return result