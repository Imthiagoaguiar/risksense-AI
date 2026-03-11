import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)
# Configuração para aceitar o seu novo domínio local
CORS(app, resources={r"/*": {"origins": ["http://localhost:5173", "http://risksense.local:5173"]}})

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        data = request.json
        desc = data.get('description', '')

        prompt = f"""
        Act as a Senior Risk Manager. Analyze the following scope: {desc}
        Return a JSON with the key "risks" containing 3 objects.
        Each object must have: 
        - "risk": short name (e.g., "Network Latency")
        - "probability": level from 1 to 5 (int)
        - "impact": level from 1 to 5 (int)
        - "mitigation": strategy summary (string)
        - "details": Deep explanation, 3 practical steps, and 1 "pro-tip".
        - "category": (Technical, Financial, Operational, or Schedule)
        All text must be in English. Respond ONLY with the JSON.
        """

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            response_format={ "type": "json_object" }
        )
        return jsonify(json.loads(response.choices[0].message.content))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        messages = data.get('messages', [])
        sys_msg = {"role": "system", "content": "You are RiskSense AI, a senior project consultant. Help the user with professional governance strategies in English."}
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[sys_msg] + messages
        )
        return jsonify({"answer": response.choices[0].message.content})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)