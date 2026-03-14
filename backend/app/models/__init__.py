# ORM models package — import all models so create_tables() can discover them
from app.models.chat import Conversation, Message  # noqa: F401
