from ai_pipeline import process_transcript


transcript = """
Today we discussed artificial intelligence,
machine learning, neural networks and deep learning.

We explored Python libraries such as
TensorFlow, PyTorch and Scikit-learn.

The session covered supervised learning,
unsupervised learning and reinforcement learning.

We also discussed how machine learning is used
in healthcare, finance and recommendation systems.
"""


try:
    result = process_transcript(transcript)

    print("\n========== THOUGHTLOOM AI ENGINE ==========\n")

    print("TITLE:")
    print(result["title"])

    print("\nSUMMARY:")
    print(result["summary"])

    print("\nCLASSIFICATION:")
    print(result["classification"])

    print("\n===========================================\n")


except Exception as error:
    print(f"Error: {error}")