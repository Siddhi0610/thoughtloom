import json

from .ollama_client import generate_response
from .prompts import bucket_recommendation_prompt


PREDEFINED_CATEGORIES = {
    "Education",
    "Technology",
    "Work",
    "Personal",
    "Finance",
    "Health",
    "Other"
}


def recommend_bucket(
    transcript: str,
    existing_buckets=None
) -> dict:
    """
    Recommends a suitable custom bucket for a thought.

    Args:
        transcript: User's thought.
        existing_buckets: Custom buckets already created by the user.

    Returns:
        Dictionary containing bucket name, description and reason.
    """

    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")

    existing_buckets = existing_buckets or []

    prompt = bucket_recommendation_prompt(
        transcript,
        existing_buckets
    )

    response = generate_response(
        prompt,
        options={"temperature": 0.2}
    )

    try:
        recommendation = json.loads(response)

    except json.JSONDecodeError as error:
        raise RuntimeError(
            f"Invalid JSON returned by Ollama: {response}"
        ) from error

    if not isinstance(recommendation, dict):
        raise RuntimeError("AI returned an invalid recommendation format.")

    bucket_name = recommendation.get("recommended_bucket")
    description = recommendation.get("description")
    reason = recommendation.get("reason")

    if not all(
        isinstance(value, str) and value.strip()
        for value in (bucket_name, description, reason)
    ):
        raise RuntimeError(
            "AI recommendation is missing required information."
        )

    bucket_name = bucket_name.strip()

    if bucket_name.casefold() in {
        category.casefold()
        for category in PREDEFINED_CATEGORIES
    }:
        raise RuntimeError(
            "AI recommended a predefined category instead of a custom bucket."
        )

    return {
        "recommended_bucket": bucket_name,
        "description": description.strip(),
        "reason": reason.strip()
    }