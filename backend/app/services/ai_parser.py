import json
import re
from groq import Groq
from app.config import settings

client = Groq(api_key=settings.GROQ_API_KEY)

SYSTEM_PROMPT = """
You are an order parser for an Indian kirana (grocery) shop.
Your job is to read customer messages and extract items with quantities.

The message can be in Telugu, English, or a mix of both.
Common Telugu words: బియ్యం=rice, నూనె=oil, పప్పు=dal, పంచదార=sugar, 
ఉప్పు=salt, మైదా=maida, బెల్లం=jaggery, సోప్=soap

Return ONLY a JSON array like this:
[
  {"name": "rice", "quantity": 2, "unit": "kg"},
  {"name": "oil", "quantity": 1, "unit": "L"},
  {"name": "soap", "quantity": 3, "unit": "pcs"}
]

Rules:
- Always use English for item names in output
- Default unit is "pcs" if not specified
- Default quantity is 1 if not specified
- If you cannot understand, return empty array: []
- Return ONLY the JSON array, nothing else
"""

def parse_order_text(message: str) -> list:
    """Parse a text order message using Groq AI."""
    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": message}
            ],
            temperature=0.1,
            max_tokens=512
        )

        raw = response.choices[0].message.content.strip()
        # Remove markdown code blocks if present
        raw = re.sub(r"```(?:json)?|```", "", raw).strip()
        items = json.loads(raw)

        if isinstance(items, list):
            return items
        return []

    except Exception as e:
        print(f"AI parsing error: {e}")
        return _fallback_parser(message)


def parse_order_image(image_base64: str) -> list:
    """Parse an order from an image using Groq vision."""
    try:
        response = client.chat.completions.create(
            model="llama-3.2-11b-vision-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_base64}"
                            }
                        },
                        {
                            "type": "text",
                            "text": SYSTEM_PROMPT + "\n\nRead this handwritten order list and extract all items."
                        }
                    ]
                }
            ],
            temperature=0.1,
            max_tokens=512
        )

        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```(?:json)?|```", "", raw).strip()
        items = json.loads(raw)

        if isinstance(items, list):
            return items
        return []

    except Exception as e:
        print(f"Image parsing error: {e}")
        return []


def _fallback_parser(message: str) -> list:
    """
    Simple regex fallback if AI fails.
    Handles patterns like: 2kg rice, 1L oil, 3 soap
    """
    items = []
    pattern = r"(\d+(?:\.\d+)?)\s*(kg|g|l|L|ml|pcs|ltr|kilo|litre)?\s*([a-zA-Z\u0C00-\u0C7F\s]+)"

    for match in re.finditer(pattern, message, re.IGNORECASE):
        qty, unit, name = match.groups()
        name = name.strip().lower()
        if name:
            items.append({
                "name": name,
                "quantity": float(qty),
                "unit": (unit or "pcs").lower()
            })
    return items

def extract_customer_details(message: str) -> dict:
    """
    Uses AI to extract name and address from 
    customer registration message.
    Handles Telugu, English, or mixed format.
    """
    try:
        prompt = """
Extract the person's name and address from this message.
The message may be in Telugu, English, or mixed.

Return ONLY a JSON object like this:
{"name": "Rajesh", "address": "Tirupati"}

If you cannot find name, return:
{"name": "", "address": ""}

Message: """ + message

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "user", "content": prompt}
            ],
            temperature=0.1,
            max_tokens=100
        )

        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```(?:json)?|```", "", raw).strip()
        details = json.loads(raw)
        return details

    except Exception as e:
        print(f"Detail extraction error: {e}")
        # Simple fallback — treat first line as name
        lines = message.strip().split("\n")
        return {
            "name": lines[0].strip() if lines else "",
            "address": lines[1].strip() if len(lines) > 1 else ""
        }



