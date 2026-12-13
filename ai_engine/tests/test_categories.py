from ai_pipeline import process_transcript


test_cases = {
    "Technology": """
    Today we explored Python programming,
    artificial intelligence, machine learning,
    neural networks and software development.
    """,

    "Education": """
    Today our mathematics lecture covered
    calculus, differentiation, integration
    and probability.
    """,

    "Work": """
    Our team meeting discussed project deadlines,
    task allocation, development progress
    and upcoming deliverables.
    """,

    "Personal": """
    Today I reflected on my personal growth,
    daily experiences, emotions and life goals.
    """,

    "Finance": """
    Today we discussed monthly budgeting,
    savings, expenses and financial planning.
    """,

    "Health": """
    We discussed physical fitness, nutrition,
    balanced diets, exercise and healthy habits.
    """
}


for expected, transcript in test_cases.items():

    try:
        result = process_transcript(transcript)

        actual = result["classification"]

        status = "PASS" if actual == expected else "CHECK"

        print(f"\nExpected: {expected}")
        print(f"Actual:   {actual}")
        print(f"Status:   {status}")

    except Exception as error:
        print(f"\nError testing {expected}: {error}")