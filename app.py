import os
from flask import Flask, render_template, request, jsonify
from groq_client import get_groq_response

app = Flask(__name__, template_folder="templates", static_folder="static")
app.config["JSON_SORT_KEYS"] = False


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.json or {}
    user_message = data.get("message", "")
    api_key = data.get("api_key") or os.environ.get("GROQ_API_KEY")
    model = data.get("model") or os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")
    api_base = data.get("api_base") or os.environ.get("GROQ_API_BASE", "https://api.groq.com/openai/v1")

    if not user_message:
        return jsonify({"error": "Pesan tidak boleh kosong."}), 400
    if not api_key:
        return jsonify({"error": "API key tidak ditemukan. Masukkan API key Groq di UI."}), 400

    try:
        assistant_response = get_groq_response(
            user_message,
            api_key=api_key,
            model=model,
            api_base=api_base,
        )
        return jsonify({"response": assistant_response})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500





if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
