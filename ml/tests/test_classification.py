from classification_engine import classify_transcript

transcript = """
Today we discussed artifical intelligence,
machine learning, neural networks and deep learning.

We also explored Python libraries such as TensorFlow,
PyTorch, and Scikit-learn.

The session covered different machine learning algorithms 
and their applications.
"""

try:
    category = classify_transcript(transcript)
    print("\n =====THOUGHLOOM CLASSIFICATION ======\n")
    print("Category:", category)
    
    print("\n =====END OF CATEGORY ======\n")
    
except Exception as error:
    print(f"Error classifying transcript: {error}")
