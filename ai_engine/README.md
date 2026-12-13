# Thoughtloom AI Engine

The Thoughtloom AI Engine is responsible for processing text transcripts using locally hosted Large Language Models (LLMs) through Ollama.

It provides three core functionalities:

1. **Summary Generator:** Generates concise summaries from transcripts.
2. **Title Generator:** Generates meaningful titles based on transcript content.
3. **Classification Engine:** Categorizes transcripts into predefined categories.

## Technology Stack

- Python 3.14
- Ollama
- Llama 3.2 (3B)
- Ollama Python Client
- Pydantic

## Project Structure

```text
ai_engine/
│
├── __init__.py
├── config.py
├── ollama_client.py
├── prompts.py
├── summary_generator.py
├── title_generator.py
├── classification_engine.py
├── ai_pipeline.py
├── requirements.txt
│
└── tests/
    ├── test_ai_engine.py
    ├── test_summary.py
    ├── test_title.py
    ├── test_classification.py
    ├── test_pipeline.py
    ├── test_validation.py
    └── test_categories.py
```

## Setup Instructions

### 1. Install Ollama

Download Ollama from:

https://ollama.com/

### 2. Download the model

```bash
ollama pull llama3.2:3b
```

### 3. Create a Python virtual environment

```bash
python -m venv venv
```

### 4. Activate the environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

## Running the AI Engine

Ensure Ollama is running before executing the application.

From the Thoughtloom project root, import the pipeline:

```python
from ai_engine.ai_pipeline import process_transcript

transcript = """
Artificial Intelligence enables computers
to perform tasks that typically require
human intelligence.
"""

result = process_transcript(transcript)

print(result)
```

## Output Format

The pipeline returns:

```json
{
  "title": "Introduction to Artificial Intelligence",
  "summary": "A concise summary of the transcript.",
  "classification": "Technology"
}
```

## Classification Categories

The classification engine currently supports:

- Education
- Technology
- Work
- Personal
- Finance
- Health
- Other

## Testing

Run tests from the Thoughtloom project root:

```bash
python -m ai_engine.tests.test_ai_engine
python -m ai_engine.tests.test_summary
python -m ai_engine.tests.test_title
python -m ai_engine.tests.test_classification
python -m ai_engine.tests.test_pipeline
python -m ai_engine.tests.test_validation
python -m ai_engine.tests.test_categories
```

## Integration

The AI engine exposes a central function:

```python
process_transcript(transcript)
```

The FastAPI backend can call this function after receiving a transcript from the Speech-to-Text module.

The generated title, summary and classification can then be stored in PostgreSQL and displayed through the React frontend.

## Contributors

| Contributor                              | Contribution                                                                                                                                          |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [@samrnsss](https://github.com/samrnsss) | AI Engine development — Ollama integration, summary generation, title generation, transcript classification, AI pipeline implementation, and testing. |

---

**Thoughtloom** — Transforming conversations into organized, meaningful knowledge.
