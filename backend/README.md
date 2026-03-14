# First Chatbot Backend

This is a FastAPI backend for a chatbot application. It manages conversations and messages, stores chat history in PostgreSQL, and generates replies with Google's Gemini API.

## Tech Stack

- Python 3.12
- FastAPI
- SQLAlchemy 2.0 (async)
- PostgreSQL
- Google Gemini API

## Features

- Create, list, fetch, and delete conversations
- Store user and AI messages in PostgreSQL
- Generate AI replies with Gemini
- Health check endpoints for app and database
- Automatic table creation on startup for local development

## Project Structure

```text
backend/
├── app/
│   ├── config.py         # Environment-based settings
│   ├── database.py       # Async DB engine and session setup
│   ├── main.py           # FastAPI app entrypoint
│   ├── models/           # SQLAlchemy models
│   ├── routers/          # API routes
│   └── schemas/          # Pydantic request/response schemas
├── .env.example          # Example environment variables
├── requirements.txt      # Python dependencies
└── run.py                # Local development runner
```

## Prerequisites

Make sure these are installed before running the project:

- Python 3.12+
- PostgreSQL
- A Gemini API key

## Setup

1. Create and activate a virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Copy the example environment file:

```bash
cp .env.example .env
```

4. Update `.env` with your actual values.

## Environment Variables

The application reads settings from `.env`.

```env
APP_NAME="First Chatbot API"
APP_ENV=development
APP_DEBUG=true
APP_HOST=0.0.0.0
APP_PORT=8000
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/chatbot_db
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```

## Run the Project

For development:

```bash
python run.py
```

Or directly with Uvicorn:

```bash
uvicorn app.main:app --reload
```

The API will start on:

```text
http://localhost:8000
```

## API Docs

When `APP_ENV` is not `production`, interactive docs are available at:

- `http://localhost:8000/docs`
- `http://localhost:8000/redoc`

## Main Endpoints

### Health

- `GET /health` - Basic liveness check
- `GET /health/db` - Database readiness check

### Conversations

- `POST /conversations` - Create a new conversation
- `GET /conversations` - List all conversations
- `GET /conversations/{conversation_id}` - Get one conversation with messages
- `DELETE /conversations/{conversation_id}` - Delete a conversation

### Chat

- `POST /conversations/{conversation_id}/chat` - Send a message and receive a Gemini reply

Example request body:

```json
{
  "message": "Hello, how are you?"
}
```

## Database Notes

- Tables are created automatically on startup with SQLAlchemy metadata.
- This is convenient for local development.
- For production, use proper migrations instead of relying on auto-created tables.

## Development Notes

- CORS origins are configured through `CORS_ORIGINS`.
- SQL query logging is enabled when `APP_DEBUG=true`.
- `run.py` enables auto-reload in development mode.

## Troubleshooting

### App fails at startup

Check that:

- PostgreSQL is running
- `DATABASE_URL` is valid
- `GEMINI_API_KEY` is set

### `/health` works but chat fails

Check that:

- Your Gemini API key is valid
- `GEMINI_MODEL` is available for your API key
- Outbound internet access is allowed from the machine running the backend
