# First Chatbot AI

Full-stack chatbot project with a React frontend and a FastAPI backend. The app lets you create conversations, store message history in PostgreSQL, and generate replies with Google Gemini.

## Tech Stack

- Frontend: React 19, Vite, Tailwind CSS 4
- Backend: FastAPI, SQLAlchemy async, Uvicorn
- Database: PostgreSQL
- AI: Google Gemini

## Project Structure

```text
first-chatbot-ai/
├── backend/   # FastAPI API, database models, Gemini integration
├── frontend/  # React chat interface
├── .gitignore
└── README.md
```

## Features

- Create, view, and delete conversations
- Send messages and receive Gemini-generated replies
- Persist conversations and messages in PostgreSQL
- Health check endpoints for app and database
- Auto-create database tables during local development

## Prerequisites

Install these before running the project:

- Node.js 20+
- npm
- Python 3.12+
- PostgreSQL
- A Gemini API key

## Environment Setup

The backend reads configuration from `backend/.env`.

1. Copy the example file:

```bash
cp backend/.env.example backend/.env
```

2. Update the values in `backend/.env`.

Example:

```env
APP_NAME=First Chatbot API
APP_ENV=development
APP_DEBUG=true
APP_HOST=0.0.0.0
APP_PORT=8000
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/chatbot_db
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```

## Install Dependencies

Frontend:

```bash
cd frontend
npm install
```

Backend:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Run Locally

Start the backend:

```bash
cd backend
source venv/bin/activate
python run.py
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- API docs: `http://localhost:8000/docs`

## How It Works

- The frontend calls the backend at `http://localhost:8000`.
- The backend stores conversations and messages in PostgreSQL.
- When you send a message, the backend loads prior conversation history, sends it to Gemini, stores both the user message and AI reply, then returns the result to the UI.

## Main API Endpoints

- `GET /health`
- `GET /health/db`
- `POST /conversations`
- `GET /conversations`
- `GET /conversations/{conversation_id}`
- `DELETE /conversations/{conversation_id}`
- `POST /conversations/{conversation_id}/chat`

Example chat request:

```json
{
  "message": "Write a short intro about FastAPI."
}
```

## Notes

- The frontend currently uses a hardcoded backend base URL: `http://localhost:8000`.
- The backend creates tables automatically on startup, which is fine for local development but should be replaced with migrations for production.
- This repo currently contains generated folders locally such as `backend/venv`, `frontend/node_modules`, and `frontend/dist`; the new `.gitignore` prevents those from being committed going forward.

## Useful Commands

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm run lint
```

Backend:

```bash
cd backend
source venv/bin/activate
python run.py
```

## Troubleshooting

If the backend fails to start:

- Check that PostgreSQL is running.
- Check that `DATABASE_URL` is correct.
- Check that `GEMINI_API_KEY` is set.

If chat requests fail:

- Check that your Gemini API key is valid.
- Check that the selected Gemini model is available to your key.
- Check that the backend machine has outbound internet access.
