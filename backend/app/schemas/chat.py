"""
Pydantic schemas for the chat API.

These define what the HTTP requests and responses look like.
They are separate from the ORM models (app/models/chat.py) which
define the database shape.
"""

import uuid
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class MessageResponse(BaseModel):
    """A single message returned by the API."""

    id: uuid.UUID
    conversation_id: uuid.UUID
    role: str
    content: str
    created_at: datetime

    # Allows Pydantic to read values directly from SQLAlchemy ORM objects
    model_config = ConfigDict(from_attributes=True)


class ConversationResponse(BaseModel):
    """A conversation (without messages) returned by the API."""

    id: uuid.UUID
    title: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ConversationWithMessages(ConversationResponse):
    """A conversation together with its full message history."""

    messages: list[MessageResponse] = []


class ChatRequest(BaseModel):
    """Body for POST /conversations/{id}/chat — send a user message."""

    message: str = Field(min_length=1, max_length=32_000)


class ChatResponse(BaseModel):
    """Response after sending a message — contains the AI reply."""

    conversation_id: uuid.UUID
    user_message: MessageResponse
    ai_message: MessageResponse
