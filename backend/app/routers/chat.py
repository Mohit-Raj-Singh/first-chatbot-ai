"""
Chat router — conversations and Gemini-powered messaging.

Endpoints
─────────
POST   /conversations                   Create a new conversation
GET    /conversations                   List all conversations
GET    /conversations/{id}              Get a conversation with its messages
DELETE /conversations/{id}              Delete a conversation

POST   /conversations/{id}/chat         Send a message → get Gemini reply

How the Gemini chat works
─────────────────────────
1. User sends a message via POST /conversations/{id}/chat
2. We load the full message history for that conversation from the DB.
3. We pass the entire history to Gemini so it has context of prior turns.
4. Gemini returns a reply.
5. Both the user message and the AI reply are saved to the DB.
6. Both messages are returned in the response.

Gemini history format:
  Each prior message is passed as {"role": "user"|"model", "parts": [text]}
  Note: Gemini uses "model" for AI turns, not "ai" — we convert when building
  the history, but store "ai" in our DB to match our schema.
"""

import uuid
from datetime import datetime, timezone

import google.generativeai as genai
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db
from app.models.chat import Conversation, Message
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationResponse,
    ConversationWithMessages,
    MessageResponse,
)

router = APIRouter(prefix="/conversations", tags=["Chat"])

# Configure Gemini once at module load time
genai.configure(api_key=settings.gemini_api_key)


# ── Helpers ───────────────────────────────────────────────────────────────────

async def _get_or_404(conversation_id: uuid.UUID, db: AsyncSession) -> Conversation:
    """Fetch a conversation by ID or raise HTTP 404."""
    result = await db.get(Conversation, conversation_id)
    if result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found.",
        )
    return result


def _build_gemini_history(messages: list[Message]) -> list[dict]:
    """
    Convert stored messages into the format Gemini's chat history expects.

    Gemini roles: "user" | "model"  (we store "ai" in DB, so we map it here)
    All but the last message are passed as history; the last is the live prompt.
    """
    return [
        {
            "role": "user" if msg.role == "user" else "model",
            "parts": [msg.content],
        }
        for msg in messages
    ]


# ── Conversation endpoints ────────────────────────────────────────────────────

@router.post(
    "",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new conversation",
)
async def create_conversation(db: AsyncSession = Depends(get_db)):
    """Start a new empty conversation. Returns the conversation object."""
    conversation = Conversation()
    db.add(conversation)
    await db.commit()
    await db.refresh(conversation)
    return conversation


@router.get(
    "",
    response_model=list[ConversationResponse],
    summary="List all conversations",
)
async def list_conversations(db: AsyncSession = Depends(get_db)):
    """Return all conversations, most recently updated first."""
    result = await db.execute(
        select(Conversation).order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.get(
    "/{conversation_id}",
    response_model=ConversationWithMessages,
    summary="Get a conversation with its messages",
)
async def get_conversation(
    conversation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    """Return a conversation together with its full message history."""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.messages))
    )
    conversation = result.scalar_one_or_none()
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found.",
        )
    return conversation


@router.delete(
    "/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a conversation",
)
async def delete_conversation(
    conversation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    """Permanently delete a conversation and all its messages."""
    conversation = await _get_or_404(conversation_id, db)
    await db.delete(conversation)
    await db.commit()


# ── Chat endpoint ─────────────────────────────────────────────────────────────

@router.post(
    "/{conversation_id}/chat",
    response_model=ChatResponse,
    summary="Send a message and get a Gemini reply",
)
async def chat(
    conversation_id: uuid.UUID,
    body: ChatRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Send a user message to Gemini and save both the user message and
    the AI reply to the database.

    The full conversation history is sent to Gemini on every request so
    it maintains context across turns.
    """
    # 1. Load the conversation + existing messages
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.messages))
    )
    conversation = result.scalar_one_or_none()
    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Conversation {conversation_id} not found.",
        )

    # 2. Build Gemini history from prior messages (excluding the new one)
    history = _build_gemini_history(conversation.messages)

    # 3. Call Gemini
    try:
        model = genai.GenerativeModel(settings.gemini_model)
        chat_session = model.start_chat(history=history)
        response = chat_session.send_message(body.message)
        ai_text = response.text
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Gemini API error: {exc}",
        )

    # 4. Persist both messages
    now = datetime.now(timezone.utc)

    user_message = Message(
        conversation_id=conversation_id,
        role="user",
        content=body.message,
        created_at=now,
    )
    ai_message = Message(
        conversation_id=conversation_id,
        role="ai",
        content=ai_text,
    )
    conversation.updated_at = now

    db.add(user_message)
    db.add(ai_message)
    await db.commit()
    await db.refresh(user_message)
    await db.refresh(ai_message)

    # 5. Set the conversation title from the first user message
    if conversation.title is None:
        # Use the first ~60 chars of the first message as the title
        conversation.title = body.message[:60]
        await db.commit()

    return ChatResponse(
        conversation_id=conversation_id,
        user_message=MessageResponse.model_validate(user_message),
        ai_message=MessageResponse.model_validate(ai_message),
    )
