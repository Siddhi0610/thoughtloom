from ai_engine.ollama_client import generate_response

prompt = """
Explain what Artificial Intelligence is 
in exactly three simple sentences.
"""

try:
    result = generate_response(prompt)
    print("\n Ollama Model Response:\n")
    print(result)
    
except RuntimeError as error:
    print(error)
