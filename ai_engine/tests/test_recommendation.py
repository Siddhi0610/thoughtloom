from unittest.mock import patch
from ai_engine.recommendation import recommend_bucket


TEST_CASES = [
    "I want to save my grandmother's chocolate cake recipe.",
    "I want to learn painting and sketching.",
    "Places I want to visit during my next vacation.",
    "Tips for growing roses and maintaining indoor plants.",
    "My favourite novels and book recommendations."
]


def test_recommendation_categories():

    for transcript in TEST_CASES:

        print("\nThought:", transcript)

        result = recommend_bucket(transcript)

        print("Recommended bucket:", result["recommended_bucket"])
        print("Description:", result["description"])
        print("Reason:", result["reason"])

        print("-" * 50)

    
def test_existing_bucket_recommendation():

    transcript = "I want to save my favourite pasta recipe."

    existing_buckets = [
        "Recipes",
        "Hobbies",
        "Travel",
        "Bookshelf"
    ]

    result = recommend_bucket(
        transcript,
        existing_buckets
    )

    print("\nExisting Bucket Test:")
    print(result)

    assert result["recommended_bucket"] == "Recipes"

    print("\nExisting bucket recommendation test passed!")
    
    
def test_empty_transcript():
    try:
        recommend_bucket("")
        assert False, "Expected ValueError for empty transcript."

    except ValueError as error:
        assert str(error) == "Transcript cannot be empty."

    print("Empty transcript test passed!")
    
def test_empty_existing_buckets():
    transcript = "I want to learn pottery and clay modelling."

    result = recommend_bucket(
        transcript,
        existing_buckets=[]
    )

    assert result["recommended_bucket"]
    assert result["description"]
    assert result["reason"]

    print("Empty existing buckets test passed!")
    
def test_invalid_json_response():
    with patch(
        "ai_engine.recommendation.generate_response",
        return_value="This is not valid JSON"
    ):
        try:
            recommend_bucket("I want to learn photography.")
            assert False, "Expected RuntimeError for invalid JSON."

        except RuntimeError as error:
            assert "Invalid JSON returned by Ollama" in str(error)

    print("Invalid JSON test passed!")
    
def test_predefined_category_rejection():
    invalid_response = """
    {
        "recommended_bucket": "Technology",
        "description": "Technology-related thoughts",
        "reason": "The thought is about programming."
    }
    """

    with patch(
        "ai_engine.recommendation.generate_response",
        return_value=invalid_response
    ):
        try:
            recommend_bucket("I want to learn Python programming.")
            assert False, "Expected RuntimeError for predefined category."

        except RuntimeError as error:
            assert "predefined category" in str(error)

    print("Predefined category rejection test passed!")
    
def test_missing_recommendation_fields():
    invalid_response = """
    {
        "recommended_bucket": "Recipes",
        "description": "",
        "reason": "The thought contains a recipe."
    }
    """

    with patch(
        "ai_engine.recommendation.generate_response",
        return_value=invalid_response
    ):
        try:
            recommend_bucket("I want to save a pasta recipe.")
            assert False, "Expected RuntimeError for missing fields."

        except RuntimeError as error:
            assert "missing required information" in str(error)

    print("Missing recommendation fields test passed!")
    
def test_invalid_response_structure():
    with patch(
        "ai_engine.recommendation.generate_response",
        return_value='["Recipes", "Hobbies"]'
    ):
        try:
            recommend_bucket("I want to save a recipe.")
            assert False, "Expected RuntimeError for invalid structure."

        except RuntimeError as error:
            assert "invalid recommendation format" in str(error)

    print("Invalid response structure test passed!")
    
if __name__ == "__main__":
    test_recommendation_categories()
    test_existing_bucket_recommendation()
    test_empty_transcript()
    test_empty_existing_buckets()
    test_invalid_json_response()
    test_invalid_response_structure()
    test_missing_recommendation_fields()
    test_predefined_category_rejection()