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
    - Do not add information that is not present
      in the transcript.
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