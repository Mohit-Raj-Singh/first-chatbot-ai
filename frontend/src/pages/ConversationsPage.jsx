import { useState } from "react";

function MessageComposer({ disabled, isSending, onSend }) {
  const [message, setMessage] = useState("");

  const handleSubmit = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || disabled || isSending) {
      return;
    }

    const didSend = await onSend(trimmedMessage);

    if (didSend) {
      setMessage("");
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <div className="mt-auto flex w-full items-center gap-3 rounded-[28px] border border-[#d8e8e3] bg-white px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(175,224,211,0.2)]">
      <button
        type="button"
        className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-transparent text-[26px] text-[#939997]"
        disabled={disabled || isSending}
      >
        +
      </button>
      <textarea
        rows="1"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message Chatbot"
        aria-label="Message Chatbot"
        disabled={disabled || isSending}
        className="max-h-[180px] flex-1 resize-none bg-transparent py-1.5 text-[#1f2a28] outline-none placeholder:text-[#939997] disabled:cursor-not-allowed"
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-transparent text-sm text-[#1f2a28]"
          disabled={disabled || isSending}
        >
          Mic
        </button>
        <button
          type="button"
          className="inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-full bg-[#afe0d3] px-3 text-xs font-semibold text-[#1f2a28] disabled:cursor-not-allowed disabled:opacity-70"
          onClick={() => void handleSubmit()}
          disabled={disabled || isSending}
        >
          {isSending ? "..." : "Go"}
        </button>
      </div>
    </div>
  );
}

export function ConversationsPage({
  activeConversation,
  activeConversationSummary,
  errorMessage,
  isLoading,
  isSending,
  onRetry,
  onSendMessage,
}) {
  const title = activeConversation?.title || activeConversationSummary?.title || "Conversation";
  const updatedLabel =
    activeConversation?.updatedLabel || activeConversationSummary?.updatedLabel || "";

  return (
    <section className="flex min-h-screen flex-col pt-8">
      <div className="flex min-h-[calc(100vh-88px)] flex-1  justify-center">
        <div className="flex min-h-[calc(100vh-108px)] w-[90%] flex-col gap-[18px] rounded-[20px] border border-[#d8e8e3] bg-white p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="m-0 text-[22px] font-medium text-[#1f2a28]">
              {title}
            </h2>
            <span className="text-xs text-[#939997]">
              {updatedLabel}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-[18px] pt-2">
            {isLoading && (
              <div className="grid flex-1 place-items-center rounded-[18px] bg-[#f8fcfb] px-6 py-10 text-center text-sm text-[#6a7370]">
                Loading conversation...
              </div>
            )}

            {!isLoading && errorMessage && (
              <div className="grid flex-1 place-items-center gap-4 rounded-[18px] bg-[#fff1ef] px-6 py-10 text-center">
                <p className="m-0 text-sm text-[#b24b3f]">{errorMessage}</p>
                <button
                  type="button"
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#1f2a28]"
                  onClick={onRetry}
                >
                  Retry
                </button>
              </div>
            )}

            {!isLoading && !errorMessage && !activeConversation && (
              <div className="grid flex-1 place-items-center rounded-[18px] bg-[#f8fcfb] px-6 py-10 text-center text-sm text-[#6a7370]">
                Select a conversation to get started.
              </div>
            )}

            {!isLoading &&
              !errorMessage &&
              activeConversation &&
              activeConversation.messages.length === 0 && (
                <div className="grid flex-1 place-items-center rounded-[18px] bg-[#f8fcfb] px-6 py-10 text-center text-sm text-[#6a7370]">
                  No messages yet. Send the first one below.
                </div>
              )}

            {!isLoading &&
              !errorMessage &&
              activeConversation?.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === "user" ? "justify-end" : ""}`}
                >
                  <div
                    className={`max-w-[min(720px,92%)] rounded-[18px] px-4 py-3.5 leading-[1.65] text-[#1f2a28] ${
                      message.role === "user" ? "bg-[#afe0d3]" : "bg-[#edf7f4]"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
          </div>

          <MessageComposer
            disabled={!activeConversation || isLoading || Boolean(errorMessage)}
            isSending={isSending}
            onSend={onSendMessage}
          />
        </div>
      </div>
    </section>
  );
}
