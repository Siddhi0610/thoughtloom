import ollama
from .config import OLLAMA_MODEL, OLLAMA_HOST, OLLAMA_TIMEOUT

client = ollama.Client(host=OLLAMA_HOST, timeout=OLLAMA_TIMEOUT)

def generate_response(prompt: str, options=None) -> str:
    """

    Sends a prompt to the configured Ollama model and 
    returns the generated response.
    """
    
    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty.")
    
    try:
        response = client.chat(
            model=OLLAMA_MODEL,
            messages = [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            options=options or {}
        )
        return response["message"]["content"].strip()
    except Exception as error:
        raise RuntimeError(
            f"Error communicating with Ollama model: {error}"
        ) from error
