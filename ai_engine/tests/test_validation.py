from ai_pipeline import process_transcript


test_cases = [
    "",
    " ",
    "       ",
    "\n\t"
]


for transcript in test_cases:

    try:
        result = process_transcript(transcript)

        print("Unexpected success:", result)

    except ValueError as error:

        print("Validation successful:", error)