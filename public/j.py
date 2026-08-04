import json
import os
import requests

API_KEY = os.getenv("CLAUDE_API_KEY")
API_URL = "https://api.anthropic.com/v1/messages"

QUEUE_FILE = "queue.json"
OUTPUT_DIR = "output"
REPORT_DIR = "reports"

os.makedirs(REPORT_DIR, exist_ok=True)

# Load queue
with open(QUEUE_FILE, "r", encoding="utf-8") as f:
    queue = json.load(f)

# Find the most recent completed but uninspected chapter
target = None
for item in queue:
    if item.get("done", False) and not item.get("inspected", False):
        target = item
        break

if target is None:
    print("No chapters awaiting inspection.")
    exit()

book = target["book"]
chapter = target["chapter"]
filename = f"{book}_{chapter}.json".replace(" ", "_").lower()
filepath = os.path.join(OUTPUT_DIR, filename)

if not os.path.exists(filepath):
    print(f"Missing file: {filepath}")
    exit()

# Load the collected JSON
with open(filepath, "r", encoding="utf-8") as f:
    collected_json = f.read()

# Prompt for Claude
prompt = f"""
You are J-Inspector.

Your job is to inspect the following JSON produced by D-Collector.
You must verify:

1. JSON validity and structure.
2. Verse numbering accuracy.
3. Original language correctness (Hebrew for Tanakh, Greek for NT).
4. Transliteration correctness (standard academic rules).
5. Directionality metadata correctness.
6. Encoding normalization (NFC).
7. No hallucinated verses or missing verses.
8. No commentary or explanation included.
9. No English text inside original-language fields.
10. No broken characters, mojibake, or stray diacritics.

Return ONLY valid JSON in this structure:

{{
  "book": "{book}",
  "chapter": {chapter},
  "approved": true or false,
  "issues": [
      "description of issue 1",
      "description of issue 2"
  ],
  "summary": "One-paragraph summary of findings."
}}

Here is the collected JSON to inspect:

