
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  User,
  Loader2,
  Trash2,
  Database,
  Sparkles,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
  source?: "AI" | "DATABASE";
};

const welcomeMessage: Message = {
  role: "assistant",
  content:
    "Hello! I am your IMS Academic Assistant. " +
    "Ask me about your attendance, fees, subjects, " +
    "results or general academic concepts.",
};

const suggestions = [
  "What is my attendance percentage?",
  "Show my pending fees",
  "Show my examination results",
  "Show my subjects",
  "Latest notices",
  "Explain OOP in Java",
];

export default function AcademicChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    welcomeMessage,
  ]);

  const [aiHistory, setAiHistory] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const question = text.trim();

    if (!question || pendingRef.current) return;

    pendingRef.current = true;

    const userMessage: Message = {
      role: "user",
      content: question,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          history: aiHistory.slice(-6),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to generate response."
        );
      }

      const assistantMessage: Message = {
        role: "assistant",
        content: data.answer,
        source: data.source,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

      // Do not add database answers to Gemini history.
      if (data.source === "AI") {
        setAiHistory((previous) =>
          [
            ...previous,
            userMessage,
            assistantMessage,
          ].slice(-6)
        );
      }

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      pendingRef.current = false;
      setLoading(false);
    }
  }

  function clearChat() {
    if (pendingRef.current) return;

    setMessages([welcomeMessage]);
    setAiHistory([]);
    setInput("");
    setError("");
  }

  return (
    <div className="flex h-[80vh] flex-col overflow-hidden
      rounded-2xl border bg-white shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between
        bg-slate-900 p-5 text-white">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3">
            <Bot size={26} />
          </div>

          <div>
            <h2 className="text-lg font-bold">
              St Marrys Academic Assistant
            </h2>

            <p className="text-xs text-gray-300">
              Powered by Gemini and LangChain
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={clearChat}
          disabled={loading}
          title="Clear conversation"
          aria-label="Clear conversation"
          className="rounded-lg p-2 hover:bg-slate-700
            disabled:opacity-50"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            {message.role === "assistant" && (
              <div className="rounded-full bg-slate-900
                p-2 text-white">
                <Bot size={18} />
              </div>
            )}

            <div className={`max-w-[85%] rounded-2xl p-4 ${
              message.role === "user"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-900"
            }`}>

              <p className="whitespace-pre-wrap break-words
                text-sm leading-relaxed">
                {message.content}
              </p>

              {message.source && (
                <div className="mt-3 flex items-center
                  gap-1 text-xs text-gray-500">

                  {message.source === "DATABASE" ? (
                    <>
                      <Database size={12} />
                      IMS Database
                    </>
                  ) : (
                    <>
                      <Sparkles size={12} />
                      Gemini AI
                    </>
                  )}

                </div>
              )}
            </div>

            {message.role === "user" && (
              <div className="rounded-full bg-blue-100
                p-2 text-blue-600">
                <User size={18} />
              </div>
            )}
          </div>
        ))}

        {messages.length === 1 && (
          <div className="grid gap-2 sm:grid-cols-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => sendMessage(suggestion)}
                disabled={loading}
                className="rounded-xl border p-3 text-left
                  text-sm text-gray-700 hover:bg-blue-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2 size={18} className="animate-spin" />
            <span className="text-sm">Thinking...</span>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-3 border-t bg-white p-4"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask me anything about your academics..."
          aria-label="Chat message"
          maxLength={1000}
          disabled={loading}
          className="min-w-0 flex-1 rounded-xl border
            px-4 py-3 text-gray-900 outline-none
            focus:border-blue-500"
        />

        <button
          type="submit"
          aria-label="Send message"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-blue-600 px-5
            text-white hover:bg-blue-700
            disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Send size={20} />
          )}
        </button>
      </form>

      <p className="px-4 pb-3 text-center text-xs text-gray-500">
        General questions may be sent to Google Gemini.
        Do not enter sensitive information.
        AI answers may contain mistakes.
      </p>
    </div>
  );
}
