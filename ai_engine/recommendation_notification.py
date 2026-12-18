import tkinter as tk

RECOMMENDED = "recommended"
OTHER = "other"


def ask_bucket_choice(recommendation: dict, fallback_category: str) -> str:
    """Show the popup. Returns RECOMMENDED or OTHER."""
    choice = {"value": OTHER}          # closing the window with X = Other

    root = tk.Tk()
    root.title("Save thought")
    root.resizable(False, False)
    root.attributes("-topmost", True)  # keep it above other windows

    message = (
        f'Recommended bucket: "{recommendation["recommended_bucket"]}"\n'
        f'{recommendation["description"]}\n\n'
        f'Why: {recommendation["reason"]}\n\n'
        f'"Other" will save it under {fallback_category}.'
    )
    tk.Label(root, text=message, wraplength=380, justify="left",
             padx=20, pady=15).pack()

    def pick(value):
        choice["value"] = value
        root.destroy()

    row = tk.Frame(root, pady=10)
    row.pack()
    tk.Button(row, text="Recommended Bucket", width=20,
              command=lambda: pick(RECOMMENDED)).pack(side="left", padx=8)
    tk.Button(row, text="Other", width=12,
              command=lambda: pick(OTHER)).pack(side="left", padx=8)

    root.mainloop()                    # waits here until the popup closes
    return choice["value"]


if __name__ == "__main__":
    fake_recommendation = {
        "recommended_bucket": "ML Exam Prep",
        "description": "Thoughts about preparing for machine learning exams.",
        "reason": "The thought is about studying ML topics.",
    }
    print("User chose:", ask_bucket_choice(fake_recommendation, "Education"))
