import { useState } from "react";

export function NewConversationPage({
  errorMessage,
  isSubmitting,
  onSubmitPrompt,
}) {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = async () => {
    const trimmedPrompt = prompt.trim();

    if (!trimmedPrompt || isSubmitting) {
      return;
    }

    const didSubmit = await onSubmitPrompt(trimmedPrompt);

    if (didSubmit) {
      setPrompt("");
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <section className="flex min-h-screen flex-col">
      <div className="flex h-14 items-center justify-between">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-transparent px-3 py-2 text-[17px] text-[#1f2a28]"
        >
          ChatGPT
          <span className="text-xs text-[#939997]">v</span>
        </button>

        <button
          type="button"
          className="rounded-full bg-[#afe0d3] px-4 py-2 text-sm font-medium text-[#1f2a28] shadow-[0_0_30px_rgba(175,224,211,0.2)]"
        >
          Get Plus
        </button>
      </div>

      <div className="grid flex-1 place-items-center text-center">
        <div className="flex w-full max-w-[760px] flex-col items-center pb-[18vh]">
          <h1 className="m-0 text-[clamp(32px,4vw,52px)] font-medium tracking-[-0.03em] text-[#1f2a28]">
            What are you working on?
          </h1>

          <div className="mt-10 flex w-full items-center gap-3 rounded-[28px] border border-[#d8e8e3] bg-white px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(175,224,211,0.2)]">
            <button
              type="button"
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-transparent text-[26px] text-[#939997]"
              disabled={isSubmitting}
            >
              +
            </button>

            <textarea
              rows="1"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything"
              aria-label="Prompt input"
              disabled={isSubmitting}
              className="max-h-[180px] flex-1 resize-none bg-transparent py-1.5 text-[#1f2a28] outline-none placeholder:text-[#939997] disabled:cursor-not-allowed"
            />

            <div className="flex items-center gap-2">
              <span className="h-6 w-6 rounded-lg bg-gradient-to-br from-[#edf7f4] to-[#afe0d3]" />
              <button
                type="button"
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-transparent text-sm text-[#1f2a28]"
                disabled={isSubmitting}
              >
                Mic
              </button>
              <button
                type="button"
                className="inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-full bg-[#afe0d3] px-3 text-xs font-semibold text-[#1f2a28] disabled:cursor-not-allowed disabled:opacity-70"
                onClick={() => void handleSubmit()}
                disabled={isSubmitting}
              >
                {isSubmitting ? "..." : "Go"}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="mt-4 rounded-2xl bg-[#fff1ef] px-4 py-3 text-sm text-[#b24b3f]">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
