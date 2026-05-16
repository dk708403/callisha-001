# Callisha AI Voice Receptionist — Backend

Production-focused AI voice receptionist for clinics and businesses.

## Architecture

```
Customer Speech
    ↓
Twilio Phone Number
    ↓
Twilio Media Streams (WebSocket) — mulaw 8kHz audio
    ↓
FastAPI WebSocket Server (/ws/media-stream)
    ↓
┌─────────────────── Audio Orchestrator ───────────────────┐
│                                                          │
│   1. Deepgram STT ──→ speech to text (< 300ms)          │
│   2. GPT-4o Brain ──→ reasoning + response (< 500ms)    │
│   3. ElevenLabs TTS → text to voice audio (< 400ms)     │
│                                                          │
│   + Interruption handling (barge-in)                     │
│   + Sentence-boundary chunking                           │
│   + Latency tracking                                     │
│                                                          │
└──────────────────────────────────────────────────────────┘
    ↓
AI Audio Response (mulaw 8kHz — zero transcoding!)
    ↓
Back to Caller
```

**Target: Total pipeline latency < 1.2 seconds.**

## System Components

| Component | Provider | Role |
|-----------|----------|------|
| STT | Deepgram (Nova-2) | Converts caller voice → text |
| LLM Brain | OpenAI GPT-4o | Reasoning, memory, conversation, booking |
| TTS | ElevenLabs (Turbo v2.5) | Converts AI text → premium voice |
| Telephony | Twilio Voice | Phone calls + media streams |
| Database | Supabase PostgreSQL | Call records, transcripts, appointments |
| Automation | n8n | Post-call workflows (calendar, WhatsApp) |

## After Call Ends

```
Backend post-call pipeline
    ↓
Extract info (GPT-4o-mini)
    ↓
Save to Supabase
    ↓
Webhook → n8n
    ↓
Calendar / WhatsApp / Email
```

## Quick Start

```bash
# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
copy .env.example .env
# Edit .env with your API keys:
#   - OPENAI_API_KEY (for GPT-4o)
#   - DEEPGRAM_API_KEY (for STT)
#   - ELEVENLABS_API_KEY (for TTS)
#   - Twilio credentials
#   - Supabase credentials

# 4. Run the server
python main.py
# or
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Root info |
| `/health` | GET | Health check |
| `/status` | GET | Detailed status with service config |
| `/twilio/voice` | POST | Inbound call webhook |
| `/twilio/status` | POST | Call status callback |
| `/ws/media-stream` | WS | Twilio media stream |

## Database Setup

Run the SQL in `database/migrations.py` in your Supabase SQL Editor.

## Twilio Configuration

1. Get a Twilio phone number
2. Set the Voice webhook URL to: `https://your-server.com/twilio/voice` (POST)
3. Set the Status callback to: `https://your-server.com/twilio/status` (POST)

## n8n Workflows

Configure these webhook URLs in n8n:
- `POST /webhook/call-ended` — Triggered after every call
- `POST /webhook/appointment-booked` — Triggered when appointment is extracted
- `POST /webhook/missed-call` — Triggered for missed/failed calls

## Project Structure

```
backend/
├── main.py                       # FastAPI entrypoint
├── config/
│   └── settings.py               # Environment configuration
├── models/
│   └── schemas.py                # Pydantic data models
├── audio/
│   └── orchestrator.py           # ★ Audio Orchestrator (STT→LLM→TTS pipeline)
├── stt/
│   └── deepgram_stt.py           # Deepgram streaming speech-to-text
├── llm/
│   └── gpt_brain.py              # GPT-4o conversational brain
├── tts/
│   └── elevenlabs_tts.py         # ElevenLabs streaming text-to-speech
├── twilio_handler/
│   └── voice_handler.py          # Inbound call webhook + TwiML
├── websocket/
│   └── media_handler.py          # Media stream bridge (Twilio ↔ Orchestrator)
├── services/
│   ├── audio.py                  # Audio transcoding utilities (legacy)
│   ├── session_manager.py        # Active call session tracking
│   └── extraction.py             # Post-call info extraction (GPT-4o-mini)
├── database/
│   ├── supabase_client.py        # Database operations
│   └── migrations.py             # SQL schema
├── workflows/
│   └── n8n_hooks.py              # n8n webhook integration
├── prompts/
│   └── system_prompt.py          # AI agent prompt builder
├── utils/
│   └── logging.py                # Structured logging
└── logs/                         # Log files
```

## Key Engineering Decisions

### Zero Transcoding in Hot Path
- **Deepgram** accepts mulaw 8kHz directly from Twilio — no conversion needed
- **ElevenLabs** outputs mulaw 8kHz directly for Twilio — no conversion needed
- This eliminates the audioop dependency from the real-time pipeline

### Sentence-Boundary Chunking
LLM tokens are accumulated and sent to TTS at natural sentence boundaries,
producing more natural-sounding speech without unnecessary pauses.

### Interruption Handling (Barge-in)
When the caller speaks during AI playback:
1. Deepgram detects voice activity
2. Orchestrator cancels LLM generation
3. ElevenLabs connection is interrupted and reconnected
4. System resumes listening for new input
```
