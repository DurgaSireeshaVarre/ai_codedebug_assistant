import os
import re
import json
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

SYSTEM_PROMPT = """
Return ONLY valid JSON. No markdown.

{
  "bug_type": "Short bug name",
  "explanation": "Explain based on user level",
  "fixed_code": "corrected code",
  "complexity": "O(n)",
  "quality": {
    "readability": 80,
    "efficiency": 70,
    "maintainability": 90
  },
  "improvements": ["improvement1", "improvement2"]
}
"""

@app.route('/')
def index():
    return render_template('index.html')


@app.route('/debug', methods=['POST'])
def debug():
    try:
        data = request.get_json()

        code = data.get('code', '')
        prompt = data.get('prompt', '')
        level = data.get('level', 'Intermediate')

        query = f"""
User Level: {level}
Issue: {prompt}

Code:
{code}
"""

        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": query}
            ],
            temperature=0.2
        )

        raw = completion.choices[0].message.content.strip()

        match = re.search(r'\{.*\}', raw, re.DOTALL)
        parsed = json.loads(match.group()) if match else {}

        return jsonify({"success": True, "data": parsed})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# ✅ CHAT API
@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()

        code = data.get('code', '')
        message = data.get('message', '')
        level = data.get('level', 'Intermediate')

        prompt = f"""
User Level: {level}
User Question: {message}

Code:
{code}

Explain clearly based on user level.
"""

        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a helpful coding assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.4
        )

        reply = completion.choices[0].message.content.strip()

        return jsonify({"success": True, "reply": reply})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)})
import webbrowser
import threading
import os

def open_browser():
    webbrowser.open_new("http://127.0.0.1:5000/")

if __name__ == "__main__":
    if os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        threading.Timer(1, open_browser).start()

    app.run(debug=True)

if __name__ == "__main__":
    app.run(debug=True)