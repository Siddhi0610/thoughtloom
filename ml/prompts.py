def summary_prompt(transcript: str) -> str:

    return f"""
    You are an intelligent note-taking assistant.

    Your task is to summarize the following transcript.

    Instructions:
    - Identify the most important information.
    - Remove unnecessary repetition and filler words.
    - Preserve important facts and details.
    - Use simple and clear language.
    - Organize the summary into bullet points.
    - Do not add information that is not present in the transcript.
    - Keep the summary concise.

    Transcript:
    {transcript}

    Generate the summary:
    """
    
def title_prompt(transcript: str) -> str:

    return f"""
    You are an intelligent note-taking assistant.

    Generate a meaningful title for the following transcript.

    Instructions:
    - Keep the title concise.
    - Use a maximum of 10 words.
    - Capture the main topic.
    - Avoid generic titles.
    - Do not include quotation marks.
    - Do not provide explanations.
    - Return only the title.

    Transcript:
    {transcript}

    Title:
    """
    
def classification_prompt(transcript: str) -> str:

    return f"""
    You are a professional content classification system
    for an AI-powered note-taking application.

    Your task is to identify the PRIMARY SUBJECT
    of the transcript.

    Choose exactly ONE category:

        1. Education:
        Academic lectures, studying, examinations,
        educational concepts and learning materials.

        2. Technology:
        Artificial Intelligence, Machine Learning,
        programming, software development, computers,
        cybersecurity and technical discussions.

        3. Work:
        Workplace meetings, project updates,
        business operations and professional tasks.

        4. Personal:
        Personal reflections, daily thoughts,
        experiences and journaling.

        5. Finance:
        Money management, budgeting, banking
        and financial planning.

        6. Health:
        Healthcare, fitness, nutrition and wellness.

        7. Other:
        Topics that do not fit the above categories.

    CLASSIFICATION RULES:

        - Identify the main subject, not merely the context.
        - If the transcript primarily discusses AI,
        programming or software, choose Technology.
        - If it primarily discusses academic subjects
        or general learning, choose Education.
        - Do not classify technical discussions as Work
        simply because they mention projects.
        - Select only one category.

    OUTPUT REQUIREMENT:

    Return only the category name.
    Do not include numbering.
    Do not provide explanations.

    TRANSCRIPT:
    {transcript}
    """
def bucket_recommendation_prompt(transcript, existing_buckets=None):

    existing_buckets = existing_buckets or []

    buckets = ", ".join(existing_buckets) if existing_buckets else "None"

    return f"""
You are an intelligent bucket recommendation assistant
for a personal thought organization application.

Predefined categories:
Education, Technology, Work, Personal, Finance, Health, Other.

User's existing custom buckets:
{buckets}

User's thought:
{transcript}

YOUR TASK:
Recommend the most suitable bucket for this thought.

STRICT RULES:

1. Never recommend any of the seven predefined categories.

2. FIRST check whether the thought belongs to an existing custom bucket.

3. If an existing bucket is semantically relevant, you MUST reuse its EXACT name.

4. Never create a synonym or alternative name for an existing relevant bucket.
    Example:
    Existing bucket: Recipes
    Thought: I want to save a pasta recipe.
    Correct recommendation: Recipes
    Incorrect recommendation: Cookbook or Food Recipes.

5. Only recommend a new bucket if NONE of the existing custom buckets are relevant.

6. Keep new bucket names short (1-3 words).

7. Avoid vague names such as Miscellaneous.

Return ONLY valid JSON:

{{
    "recommended_bucket": "Recipes",
    "description": "Saved recipes and cooking ideas",
    "reason": "The thought contains a recipe."
}}
"""