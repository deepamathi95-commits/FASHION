
import { useEffect, useRef, useState } from "react";

import {
  MessageCircle,
  X,
  Send,
  Bot,
  User,
  Sparkles,
} from "lucide-react";

import api from "../../services/api";

export default function StyleVistaChatbot() {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! Welcome to STYLEVISTA AI. I'm here to help you with orders, delivery tracking, payments, product recommendations, and shopping questions. How can I help you today?",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, chatOpen]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const message = chatInput.trim();

    if (!message || chatSending) return;

    setChatInput("");

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setChatSending(true);

    try {
      const response = await api.post("chatbot/", {
        message,
      });

      let answer = response.data?.answer;

      if (Array.isArray(answer)) {
        answer = answer
          .filter((block) => block?.type === "text")
          .map((block) => block.text || "")
          .join("\n");
      }

      if (typeof answer !== "string" || !answer.trim()) {
        throw new Error("The AI assistant returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: answer.trim(),
        },
      ]);
    } catch (error) {
      console.error("STYLEVISTA chatbot error:", error);

      const errorMessage =
        error.response?.status === 401
          ? "Your session may have expired. Please sign in again."
          : error.response?.data?.error ||
            error.response?.data?.detail ||
            "Sorry, I'm temporarily unavailable. Please try again.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    } finally {
      setChatSending(false);
    }
  };

  return (
    <>
      {!chatOpen && (
        <button
          type="button"
          className="sv-chat-floating-button"
          onClick={() => setChatOpen(true)}
          aria-label="Open STYLEVISTA AI assistant"
        >
          <MessageCircle size={25} />
          <span className="sv-chat-online-dot" />
        </button>
      )}

      {chatOpen && (
        <section
          className="sv-chat-window"
          aria-label="STYLEVISTA AI chat"
        >
          <div className="sv-chat-header">
            <div className="sv-chat-brand">
              <div className="sv-chat-avatar">
                <Sparkles size={21} />
              </div>

              <div>
                <h3>STYLEVISTA AI</h3>
                <span>
                  <span className="sv-chat-status-dot" />
                  Online Assistant
                </span>
              </div>
            </div>

            <button
              type="button"
              className="sv-chat-close"
              onClick={() => setChatOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={21} />
            </button>
          </div>

          <div className="sv-chat-messages" aria-live="polite">
            <div className="sv-chat-date-label">
              STYLEVISTA CUSTOMER SUPPORT
            </div>

            {messages.map((message, index) => (
              <div
                key={index}
                className={`sv-chat-message ${
                  message.role === "user"
                    ? "sv-chat-user"
                    : "sv-chat-assistant"
                }`}
              >
                {message.role === "assistant" && (
                  <div className="sv-message-avatar">
                    <Bot size={17} />
                  </div>
                )}

                <div className="sv-message-content">
                  {message.content}
                </div>

                {message.role === "user" && (
                  <div className="sv-message-avatar sv-user-avatar">
                    <User size={17} />
                  </div>
                )}
              </div>
            ))}

            {chatSending && (
              <div className="sv-chat-message sv-chat-assistant">
                <div className="sv-message-avatar">
                  <Bot size={17} />
                </div>

                <div className="sv-typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            className="sv-chat-input-area"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Ask STYLEVISTA AI..."
              value={chatInput}
              onChange={(event) =>
                setChatInput(event.target.value)
              }
              disabled={chatSending}
              maxLength={2000}
              aria-label="Type your message"
            />

            <button
              type="submit"
              disabled={!chatInput.trim() || chatSending}
              aria-label="Send message"
            >
              <Send size={19} />
            </button>
          </form>

          <div className="sv-chat-footer">
            Powered by STYLEVISTA AI
          </div>
        </section>
      )}
    </>
  );
}
