from .ollama_client import generate_response
from .prompts import summary_prompt

def generate_summary(transcript: str) -> str:
    
    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")
    prompt = summary_prompt(transcript)
    summary = generate_response(prompt)
    
    if not summary:
        raise RuntimeError("Summary generation failed.")
    return summary