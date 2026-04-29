# RehatClip — AI Video Clipper Platform

Transform long-form videos into viral short clips with AI-powered highlight detection, smart subtitles, and automatic reframing.

## 🏗️ Architecture

```
Frontend (Next.js)  →  Backend (Express + BullMQ)  →  AI Service (Python/Whisper)
                                ↓
                        Redis (Job Queue)
                                ↓
                        FFmpeg Processing
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- FFmpeg installed and in PATH
- Docker (for Redis)
- yt-dlp (for YouTube URL support)

### 1. Start Redis
```bash
docker-compose up -d
```

### 2. Start AI Service (Python)
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

### 3. Start Backend
```bash
cd backend
npm install
npm run dev
```

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### 5. Open the App
Navigate to http://localhost:3000

## 📁 Project Structure

```
├── frontend/          # Next.js 14 (App Router + TailwindCSS + shadcn)
├── backend/           # Express + BullMQ + FFmpeg
├── ai-service/        # Python FastAPI + Whisper
└── docker-compose.yml # Redis
```

## ⚙️ Configuration

### Backend (.env)
```
PORT=3001
REDIS_URL=redis://localhost:6379
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=anthropic/claude-sonnet-4
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## 🎬 AI Pipeline

1. **Extract Audio** — FFmpeg extracts WAV from video
2. **Transcribe** — Whisper generates word-level timestamps
3. **Detect Scenes** — Scene boundary analysis
4. **Score Highlights** — LLM ranks viral potential (1–100)
5. **Generate Clips** — FFmpeg cuts highlight segments
6. **Add Subtitles** — ASS subtitle burn with style presets
7. **Reframe** — Center crop to 9:16 for vertical platforms
