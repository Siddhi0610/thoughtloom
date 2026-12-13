import re
from .ollama_client import generate_response
from .prompts import classification_prompt

VALID_CATEGORIES = [
    "Education",
    "Technology",
    "Work",
    "Personal",
    "Finance",
    "Health",
    "Other"
]

def classify_transcript(transcript: str) -> str:
    """
    Classifies a transcript into one of the predefined 
    categories.
    """
    
    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")
    
    prompt = classification_prompt(transcript)
    
    response = generate_response(
        prompt,
        options={"temperature": 0}
        )
    
    if not response:
        raise RuntimeError("Classification returned an empty response.")

    # Extract the first line
    first_line = response.strip().splitlines()[0]

    # Remove numbering and bullet points
    first_line = re.sub(
        r"^\s*(?:\d+[\.\)]\s*|[-*]\s*)",
        "",
        first_line
    )

    # Remove common response prefixes
    first_line = re.sub(
        r"^(?:category|the category is)\s*:\s*",
        "",
        first_line,
        flags=re.IGNORECASE
    )

    # Remove surrounding punctuation
    candidate = first_line.strip().strip(" .:,'\"")

    # Validate exact category
    for category in VALID_CATEGORIES:

        if candidate.casefold() == category.casefold():
            return category

    raise RuntimeError(
        f"Invalid classification response: {response}"
    )