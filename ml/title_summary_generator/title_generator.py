from .ollama_client import generate_response
from .prompts import title_prompt

def generate_title(transcript: str) -> str:
    
    if not transcript or not transcript.strip():
        raise ValueError("Transcript cannot be empty.")
    prompt = title_prompt(transcript)
    
    title = generate_response(prompt)
    
    if not title:
        raise RuntimeError("Title generation failed.")
    
    return title.strip().strip('"').strip("'")