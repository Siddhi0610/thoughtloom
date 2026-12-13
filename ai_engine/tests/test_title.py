from title_generator import generate_title

transcript = """
Artificial Intelligence (AI) is transforming the modern world.

Machine learning, a subset of AI, enables systems to learn from
data and improve over time.

There are three major types of Machine Learning.
Supervised learning, Unsupervised learning, and
Reinforcement learning.

Machine learning is widely used in healthcare, 
finance, education, and recommendation systems, 
and autonomous vehicles.

"""

try:
    title = generate_title(transcript)
    print("\n =====THOUGHLOOM TITLE ======\n")
    print(title)
    
    print("\n =====END OF TITLE ======\n")
    
except Exception as error:
    print(f"Error generating title: {error}")