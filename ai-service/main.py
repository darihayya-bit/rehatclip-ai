"""
RehatClip AI Microservice — Whisper Transcription
Run: uvicorn main:app --host 0.0.0.0 --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import whisper
import os
import json

app = FastAPI(title="RehatClip AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Whisper model (use "base" for speed, "medium" for accuracy)
MODEL_SIZE = os.environ.get("WHISPER_MODEL", "base")
print(f"Loading Whisper model: {MODEL_SIZE}...")
model = whisper.load_model(MODEL_SIZE)
print(f"Whisper model '{MODEL_SIZE}' loaded successfully!")


class TranscribeRequest(BaseModel):
    audio_path: str


class TranscriptWord(BaseModel):
    word: str
    start: float
    end: float
    confidence: float = 1.0


class TranscriptSegment(BaseModel):
    text: str
    start: float
    end: float
    words: list[TranscriptWord] = []


class TranscribeResponse(BaseModel):
    text: str
    segments: list[TranscriptSegment]


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_SIZE}


@app.post("/transcribe", response_model=TranscribeResponse)
def transcribe(req: TranscribeRequest):
    if not os.path.exists(req.audio_path):
        raise HTTPException(status_code=404, detail=f"Audio file not found: {req.audio_path}")

    try:
        result = model.transcribe(
            req.audio_path,
            language=None,  # auto-detect
            word_timestamps=True,
            verbose=False,
        )

        segments = []
        for seg in result.get("segments", []):
            words = []
            for w in seg.get("words", []):
                words.append(TranscriptWord(
                    word=w.get("word", "").strip(),
                    start=round(w.get("start", 0), 3),
                    end=round(w.get("end", 0), 3),
                    confidence=round(w.get("probability", 1.0), 3),
                ))

            segments.append(TranscriptSegment(
                text=seg.get("text", "").strip(),
                start=round(seg.get("start", 0), 3),
                end=round(seg.get("end", 0), 3),
                words=words,
            ))

        return TranscribeResponse(
            text=result.get("text", "").strip(),
            segments=segments,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
