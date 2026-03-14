import { startTransition, useEffect, useMemo, useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { useHashRoute } from "./hooks/useHashRoute";
import { ConversationsPage } from "./pages/ConversationsPage";
import { NewConversationPage } from "./pages/NewConversationPage";
import {
  createConversation,
  deleteConversation,
  fetchConversation,
  fetchConversations,
  sendConversationMessage,
} from "./services/conversationsApi";

function getConversationIdFromRoute(route) {
  if (!route.startsWith("/conversations/")) {
    return null;
  }

  return route.split("/")[2] || null;
}

function App() {
  const { route, navigate } = useHashRoute();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [conversationsStatus, setConversationsStatus] = useState("idle");
  const [conversationStatus, setConversationStatus] = useState("idle");
  const [sendStatus, setSendStatus] = useState("idle");
  const [createStatus, setCreateStatus] = useState("idle");
  const [sidebarError, setSidebarError] = useState("");
  const [conversationError, setConversationError] = useState("");
  const [conversationReloadKey, setConversationReloadKey] = useState(0);

  const routeConversationId = useMemo(() => getConversationIdFromRoute(route), [route]);
  const currentConversationId = useMemo(() => {
    if (route === "/new" || route === "/conversations") {
      return null;
    }

    return routeConversationId || activeConversationId;
  }, [activeConversationId, route, routeConversationId]);
  const activeConversationSummary = useMemo(
    () =>
      conversations.find((conversation) => conversation.id === currentConversationId) ??
      null,
    [conversations, currentConversationId],
  );

  const handleNavigate = (nextRoute) => {
    setActiveConversationId(getConversationIdFromRoute(nextRoute));
    navigate(nextRoute);
  };

  useEffect(() => {
    let isCancelled = false;

    async function loadConversations() {
      setConversationsStatus("loading");
      setSidebarError("");

      try {
        const nextConversations = await fetchConversations();

        if (isCancelled) {
          return;
        }

        setConversations(nextConversations);
        setConversationsStatus("success");
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setSidebarError(error.message);
        setConversationsStatus("error");
      }
    }

    loadConversations();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (route === "/conversations" && conversations.length > 0) {
      startTransition(() => {
        navigate(`/conversations/${conversations[0].id}`);
      });
    }
  }, [conversations, navigate, route]);

  useEffect(() => {
    if (!currentConversationId) {
      return;
    }

    let isCancelled = false;

    async function loadConversation() {
      setConversationStatus("loading");
      setConversationError("");
      setActiveConversation(null);

      try {
        const nextConversation = await fetchConversation(currentConversationId);

        if (isCancelled) {
          return;
        }

        setActiveConversation(nextConversation);
        setConversationStatus("success");
        setConversations((currentConversations) =>
          currentConversations.map((conversation) =>
            conversation.id === nextConversation.id
              ? { ...conversation, ...nextConversation }
              : conversation,
          ),
        );
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setConversationError(error.message);
        setConversationStatus("error");
      }
    }

    loadConversation();

    return () => {
      isCancelled = true;
    };
  }, [conversationReloadKey, currentConversationId]);

  const refreshConversations = async () => {
    try {
      const nextConversations = await fetchConversations();
      setConversations(nextConversations);
      setConversationsStatus("success");
      setSidebarError("");
      return nextConversations;
    } catch (error) {
      setConversationsStatus("error");
      setSidebarError(error.message);
      throw error;
    }
  };

  const handleStartConversation = async (prompt) => {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt) {
      return false;
    }

    setCreateStatus("loading");
    setConversationError("");
    setSidebarError("");

    try {
      const conversation = await createConversation();
      setConversations((currentConversations) => [conversation, ...currentConversations]);
      setActiveConversationId(conversation.id);
      handleNavigate(`/conversations/${conversation.id}`);

      const response = await sendConversationMessage(conversation.id, trimmedPrompt);
      const updatedConversation = await fetchConversation(response.conversationId);

      setActiveConversation(updatedConversation);
      setConversationStatus("success");
      setConversations((currentConversations) =>
        currentConversations.map((item) =>
          item.id === updatedConversation.id ? { ...item, ...updatedConversation } : item,
        ),
      );
      setCreateStatus("success");
      setSendStatus("success");
      await refreshConversations();
      return true;
    } catch (error) {
      setCreateStatus("error");
      setConversationStatus("error");
      setConversationError(error.message);
      return false;
    }
  };

  const handleSendMessage = async (message) => {
    if (!currentConversationId) {
      return false;
    }

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return false;
    }

    setSendStatus("loading");
    setConversationError("");

    try {
      const response = await sendConversationMessage(currentConversationId, trimmedMessage);

      setActiveConversation((currentConversation) => {
        if (!currentConversation) {
          return currentConversation;
        }

        return {
          ...currentConversation,
          messages: [
            ...currentConversation.messages,
            response.userMessage,
            response.aiMessage,
          ],
          updatedAt: new Date().toISOString(),
          updatedLabel: "Recently updated",
          preview: response.aiMessage.content || trimmedMessage,
        };
      });

      setConversations((currentConversations) =>
        currentConversations.map((conversation) =>
          conversation.id === currentConversationId
            ? {
                ...conversation,
                preview: response.aiMessage.content || trimmedMessage,
                updatedAt: new Date().toISOString(),
                updatedLabel: "Recently updated",
              }
            : conversation,
        ),
      );

      setSendStatus("success");
      await refreshConversations();
      return true;
    } catch (error) {
      setSendStatus("error");
      setConversationError(error.message);
      return false;
    }
  };

  const handleDeleteConversation = async (conversationId) => {
    try {
      await deleteConversation(conversationId);
      let remainingConversations = [];

      setConversations((currentConversations) => {
        remainingConversations = currentConversations.filter(
          (conversation) => conversation.id !== conversationId,
        );

        return remainingConversations;
      });

      if (currentConversationId === conversationId) {
        setActiveConversationId(null);
        setActiveConversation(null);
        setConversationError("");
        setConversationStatus("idle");

        if (remainingConversations.length > 0) {
          handleNavigate(`/conversations/${remainingConversations[0].id}`);
        } else {
          handleNavigate("/new");
        }
      }
    } catch (error) {
      setSidebarError(error.message);
    }
  };

  return (
    <div className="grid min-h-screen bg-[#f8fcfb] text-[#1f2a28] lg:grid-cols-[260px_minmax(0,1fr)]">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        conversationsStatus={conversationsStatus}
        errorMessage={sidebarError}
        isCollapsed={isSidebarCollapsed}
        onDeleteConversation={handleDeleteConversation}
        onToggle={() => setIsSidebarCollapsed((currentValue) => !currentValue)}
        onNavigate={handleNavigate}
        route={route}
      />

      <main className="min-w-0 px-4 pb-4 lg:px-6 lg:pb-6">
        {route === "/new" ? (
          <NewConversationPage
            isSubmitting={createStatus === "loading"}
            errorMessage={conversationError}
            onSubmitPrompt={handleStartConversation}
          />
        ) : (
          <ConversationsPage
            activeConversation={activeConversation}
            activeConversationSummary={activeConversationSummary}
            errorMessage={conversationError}
            isLoading={conversationStatus === "loading"}
            isSending={sendStatus === "loading" || createStatus === "loading"}
            onRetry={() => setConversationReloadKey((currentValue) => currentValue + 1)}
            onSendMessage={handleSendMessage}
          />
        )}
      </main>
    </div>
  );
}

export default App;
