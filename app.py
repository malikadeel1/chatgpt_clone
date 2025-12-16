from flask import Flask, render_template, request, jsonify
from openai import OpenAI
import os

app = Flask(__name__)

# Initialize the client as per the user's example
# Assuming the API key is set in environment variables or user handles it locally
# We can also check if a key is provided in a .env file if needed, but for now we follow the snippet.
try:
    client = OpenAI()
except Exception as e:
    print(f"Warning: OpenAI client could not be initialized directly: {e}")
    client = None

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    if not client:
        return jsonify({"error": "OpenAI client not initialized. Check API Key."}), 500

    data = request.json
    user_message = data.get('message', '')

    if not user_message:
        return jsonify({"error": "No message provided"}), 400

    try:
        # Using the exact pattern from the user's example.py
        response = client.responses.create(
            model="gpt-5-nano",
            input=user_message
        )
        # Assuming response.output_text is the correct accessor based on example.py
        # There might be a need to inspect the response object if this fails, but we follow the example.
        bot_reply = response.output_text
        
        return jsonify({"reply": bot_reply})
    except Exception as e:
        print(f"Error calling API: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)
