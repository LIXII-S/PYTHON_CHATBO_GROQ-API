import os
import requests

SYSTEM_PROMPT = (
    "Anda adalah asisten Helpdesk TI. Jawab pertanyaan terkait masalah teknis, "
    "pengaturan perangkat, jaringan, keamanan, dan dukungan pengguna dengan jelas "
    "dan langkah-langkah praktis."
)


def build_payload(user_message: str, model: str) -> dict:
    return {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        "max_tokens": 400,
        "temperature": 0.6,
    }


def get_groq_response(user_message: str, api_key: str, model: str = None, api_base: str = None) -> str:
    if not api_key:
        raise ValueError("API key Groq tidak boleh kosong.")

    model = model or os.environ.get("GROQ_MODEL", "llama3-70b-8192")
    api_base = api_base or os.environ.get("GROQ_API_BASE", "https://api.groq.com/openai/v1")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    endpoint = f"{api_base}/chat/completions"
    payload = build_payload(user_message, model)
    response = requests.post(endpoint, headers=headers, json=payload, timeout=30)
    response.raise_for_status()
    data = response.json()

    if "choices" in data and len(data["choices"]) > 0:
        return data["choices"][0].get("message", {}).get("content", "")

    if "output" in data and len(data["output"]) > 0:
        return str(data["output"][0].get("content", ""))

    raise RuntimeError("Tidak dapat memproses respons dari Groq API.")
