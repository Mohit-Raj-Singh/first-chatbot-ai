function SidebarNavItem({ icon, isActive, isCollapsed, label, onClick }) {
  const baseClasses =
    "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm text-[#1f2a28] transition-colors";
  const stateClasses = isActive
    ? "bg-[#afe0d3]/50"
    : "bg-transparent hover:bg-[#afe0d3]/50";

  return (
    <button
      type="button"
      className={`${baseClasses} ${stateClasses}`}
      onClick={onClick}
      title={label}
    >
      <span
        className="inline-flex h-[18px] min-w-[18px] items-center justify-center text-[#1f2a28]/90"
        aria-hidden="true"
      >
        {icon}
      </span>
      {!isCollapsed && <span>{label}</span>}
    </button>
  );
}

function ConversationListItem({
  conversation,
  isActive,
  isCollapsed,
  onClick,
  onDelete,
}) {
  const baseClasses =
    "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors";
  const stateClasses = isActive
    ? "bg-[#afe0d3]/50"
    : "bg-transparent hover:bg-[#afe0d3]/50";

  return (
    <div className={`${baseClasses} ${stateClasses}`}>
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        onClick={onClick}
        title={conversation.title}
      >
        <span
          className="inline-flex h-[18px] min-w-[18px] items-center justify-center text-[#1f2a28]/90"
          aria-hidden="true"
        >
          {conversation.title.charAt(0)}
        </span>

        {!isCollapsed && (
          <span className="flex min-w-0 flex-col gap-0.5">
            <strong className="truncate text-sm font-medium text-[#1f2a28]">
              {conversation.title}
            </strong>
            <small className="truncate text-xs text-[#939997]">
              {conversation.updatedLabel}
            </small>
          </span>
        )}
      </button>

      {!isCollapsed && (
        <button
          type="button"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs text-[#6a7370] transition-colors hover:bg-white"
          onClick={() => onDelete(conversation.id)}
          aria-label={`Delete ${conversation.title}`}
          title={`Delete ${conversation.title}`}
        >
          x
        </button>
      )}
    </div>
  );
}

export function Sidebar({
  conversations,
  activeConversationId,
  conversationsStatus,
  errorMessage,
  isCollapsed,
  onDeleteConversation,
  onToggle,
  onNavigate,
  route,
}) {
  return (
    <aside
      className={`flex gap-3 border-r border-[#d8e8e3] bg-[#edf7f4] px-2 py-2.5 ${
        isCollapsed ? "w-full flex-col lg:h-screen lg:w-[72px]" : "flex-col lg:h-screen"
      }`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="relative h-8 w-8" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border-[1.5px] border-[#1f2a28]/70" />
            <span className="absolute inset-2 rounded-full bg-[#afe0d3]" />
          </div>

          {!isCollapsed && (
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center gap-[3px] rounded-[10px] bg-[#afe0d3]/35"
              onClick={onToggle}
              aria-label="Collapse sidebar"
            >
              <span className="h-0.5 w-3.5 rounded-full bg-[#1f2a28]" />
              <span className="h-0.5 w-3.5 rounded-full bg-[#1f2a28]" />
            </button>
          )}
        </div>

        {isCollapsed && (
          <button
            type="button"
            className="inline-flex h-9 w-9 flex-col items-center justify-center gap-1 rounded-[10px] bg-transparent"
            onClick={onToggle}
            aria-label="Expand sidebar"
          >
            <span className="h-0.5 w-3.5 rounded-full bg-[#1f2a28]" />
            <span className="h-0.5 w-3.5 rounded-full bg-[#1f2a28]" />
            <span className="h-0.5 w-3.5 rounded-full bg-[#1f2a28]" />
          </button>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        <SidebarNavItem
          icon="+"
          isActive={route === "/new"}
          isCollapsed={isCollapsed}
          label="New chat"
          onClick={() => onNavigate("/new")}
        />
        <SidebarNavItem
          icon="O"
          isActive={route === "/conversations" || route.startsWith("/conversations/")}
          isCollapsed={isCollapsed}
          label="Search chats"
          onClick={() => onNavigate("/conversations")}
        />
      </nav>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5">
        {!isCollapsed && (
          <p className="m-0 text-[13px] text-[#939997]">Your chats</p>
        )}

        <div className="flex min-h-0 flex-col gap-1 overflow-y-auto pr-1">
          {conversationsStatus === "loading" && !isCollapsed && (
            <p className="m-0 rounded-xl bg-white/60 px-3 py-2 text-sm text-[#6a7370]">
              Loading conversations...
            </p>
          )}

          {conversationsStatus === "error" && !isCollapsed && (
            <p className="m-0 rounded-xl bg-[#fff1ef] px-3 py-2 text-sm text-[#b24b3f]">
              {errorMessage}
            </p>
          )}

          {conversationsStatus === "success" &&
            conversations.length === 0 &&
            !isCollapsed && (
              <p className="m-0 rounded-xl bg-white/60 px-3 py-2 text-sm text-[#6a7370]">
                No conversations yet.
              </p>
            )}

          {conversations.map((conversation) => (
            <ConversationListItem
              key={conversation.id}
              conversation={conversation}
              isActive={activeConversationId === conversation.id && route !== "/new"}
              isCollapsed={isCollapsed}
              onClick={() => onNavigate(`/conversations/${conversation.id}`)}
              onDelete={onDeleteConversation}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
