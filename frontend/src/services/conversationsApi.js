const API_BASE_URL = "http://localhost:8000";

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function request(path, options = {}) {
  const response = await fetch(buildUrl(path), {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = "Something went wrong while talking to the server.";

    try {
      const errorBody = await response.json();
      errorMessage =
        errorBody.detail ||
        errorBody.message ||
        errorMessage;
    } catch {
      // Fall back to the generic message when the response is not JSON.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function formatConversationTitle(title, fallback) {
  if (typeof title === "string" && title.trim()) {
    return title.trim();
  }

  return fallback;
}

function formatUpdatedLabel(dateValue) {
  if (!dateValue) {
    return "Recently updated";
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently updated";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

export function normalizeMessage(message, fallbackRole = "assistant") {
  const content =
    typeof message?.content === "string"
      ? message.content
      : typeof message?.message === "string"
        ? message.message
        : "";

  return {
    id:
      message?.id ||
      message?.message_id ||
      `${fallbackRole}-${message?.created_at || content.slice(0, 24) || Date.now()}`,
    role: message?.role || fallbackRole,
    content,
    createdAt: message?.created_at || null,
  };
}

export function normalizeConversationSummary(conversation) {
  const previewSource =
    conversation?.preview ||
    conversation?.last_message ||
    conversation?.messages?.at?.(-1)?.content ||
    "";

  return {
    id: conversation.id,
    title: formatConversationTitle(conversation.title, "Untitled conversation"),
    preview: previewSource,
    createdAt: conversation.created_at || null,
    updatedAt: conversation.updated_at || conversation.created_at || null,
    updatedLabel: formatUpdatedLabel(
      conversation.updated_at || conversation.created_at,
    ),
  };
}

export function normalizeConversationDetail(conversation) {
  const summary = normalizeConversationSummary(conversation);

  return {
    ...summary,
    messages: Array.isArray(conversation.messages)
      ? conversation.messages.map((message) => normalizeMessage(message))
      : [],
  };
}

export async function fetchConversations() {
  const conversations = await request("/conversations", { method: "GET" });
  return Array.isArray(conversations)
    ? conversations.map(normalizeConversationSummary)
    : [];
}

export async function createConversation() {
  const conversation = await request("/conversations", { method: "POST" });
  return normalizeConversationSummary(conversation);
}

export async function fetchConversation(conversationId) {
  const conversation = await request(`/conversations/${conversationId}`, {
    method: "GET",
  });
  return normalizeConversationDetail(conversation);
}

export async function deleteConversation(conversationId) {
  await request(`/conversations/${conversationId}`, { method: "DELETE" });
}

export async function sendConversationMessage(conversationId, message) {
  const response = await request(`/conversations/${conversationId}/chat`, {
    method: "POST",
    body: JSON.stringify({ message }),
  });

  return {
    conversationId: response.conversation_id || conversationId,
    userMessage: normalizeMessage(response.user_message, "user"),
    aiMessage: normalizeMessage(response.ai_message, "assistant"),
  };
}
