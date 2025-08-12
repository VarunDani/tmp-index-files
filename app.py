from flask import Flask, request
from flask_cors import CORS
import whisper
import tempfile

app = Flask(__name__)
CORS(app)  # allow your frontend to reach this

# Load Whisper once at startup
model = whisper.load_model("small.en")

@app.route("/transcribe", methods=["POST"])
def transcribe():
    audio = request.files.get("audio")
    if not audio:
        return {"error": "no file"}, 400

    # save to temp file
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        audio.save(tmp.name)
        print(f"[+] Saved audio to {tmp.name}")
        result = model.transcribe(tmp.name)
        text = result["text"].strip()

    # print to console (backend)
    print(f"🗣️ Transcription: {text}")
    return {"text": text}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10999, debug=True)
