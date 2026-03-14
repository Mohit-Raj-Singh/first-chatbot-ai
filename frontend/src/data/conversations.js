export const conversations = [
  {
    id: "onboarding-flow",
    title: "Onboarding flow ideas",
    updatedAt: "2m ago",
    preview: "Suggest a welcome flow for first-time users.",
    messages: [
      {
        id: "onboarding-user",
        role: "user",
        content: "Help me design a simple onboarding assistant for new users.",
      },
      {
        id: "onboarding-assistant",
        role: "assistant",
        content:
          "Start with a short welcome, ask one clarifying question, then suggest the next best action.",
      },
    ],
  },
  {
    id: "support-replies",
    title: "Support replies",
    updatedAt: "18m ago",
    preview: "Draft calm responses for delayed order questions.",
    messages: [
      {
        id: "support-user",
        role: "user",
        content: "Write a polite reply for a delayed shipment complaint.",
      },
      {
        id: "support-assistant",
        role: "assistant",
        content:
          "Acknowledge the delay, share the latest status, and offer the next support step clearly.",
      },
    ],
  },
  {
    id: "faq-draft",
    title: "FAQ draft",
    updatedAt: "1h ago",
    preview: "Organize product questions into a usable FAQ.",
    messages: [
      {
        id: "faq-user",
        role: "user",
        content: "Turn these repeated support questions into a cleaner FAQ.",
      },
      {
        id: "faq-assistant",
        role: "assistant",
        content:
          "Group them by pricing, delivery, refunds, and account access to keep the answers easier to scan.",
      },
    ],
  },
];
