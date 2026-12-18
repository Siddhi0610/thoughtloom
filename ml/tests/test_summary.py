from summary_generator import generate_summary

transcript = """
Artificial Intelligence (AI) is transforming the modern world.

Machine learning, a subset of AI, enables systems to learn from 
data and improve over time.

There are three major types of Machine Learning.

Supervised learning involves training a model on labeled data,
where the correct output is known.

Unsupervised learning involves training a model on unlabeled data,
where the model tries to find patterns and relationships in the data.

Reinforcement learning involves training a model to make decisions
based on feedback from its environment, learning from rewards and penalties.

Machine learning is widely used in healthcare, finance, education, 
recommendation systems, and autonomous vehicles.
"""

try:
    summary = generate_summary(transcript)
    print("\n =====THOUGHLOOM SUMMARY ======\n")
    
    print(summary)
    
    print("\n =====END OF SUMMARY ======\n")
    
except Exception as error:
    print(f"Error generating summary: {error}")