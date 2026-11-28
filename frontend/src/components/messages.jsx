import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiSend, FiArrowUpRight, FiRotateCcw } from "react-icons/fi";
import UserSidebar from "./usersidebar";
import { getBotReply, WELCOME, QUICK_REPLIES } from "./chatbotEngine";
import "./usersidebar.css";
import "./messages.css";

// "Chat with Gild Crew" — automated assistant, shown inside the account layout.
// The conversation is kept in this browser only (localStorage), per signed-in user.

const storageKey = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return `gg-chat-${user?.userID || "guest"}`;
  } catch {
    return "gg-chat-guest";
  }
};

const now = () => new Date().toISOString();
const welcomeMessage = () => ({ id: "welcome", from: "bot", text: WELCOME, actions: [], at: now() });

const loadMessages = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey()) || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    /* ignore */
  }
  return [welcomeMessage()];
};

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });

export default function Messages() {
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // Persist (last 60 messages)
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(messages.slice(-60)));
    } catch {
      /* ignore */
    }
  }, [messages]);

  // Keep the newest message in view
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const send = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, from: "user", text: clean, at: now() }]);
    setInput("");
    setTyping(true);

    const reply = getBotReply(clean);
    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, from: "bot", text: reply.text, actions: reply.actions, at: now() },
      ]);
      setTyping(false);
      inputRef.current?.focus();
    }, 700);
  };

  const restart = () => {
    clearTimeout(timerRef.current);
    setTyping(false);
    setMessages([welcomeMessage()]);
  };

  const lastIsBot = messages[messages.length - 1]?.from === "bot";

  return (
    <div className="user-page-container gg-messages-page">
      <UserSidebar />

      <section className="gg-chat" aria-label="Chat with Gild Crew">
        {/* Header */}
        <header className="gg-chat-head">
          <div className="gg-chat-avatar" aria-hidden="true">G<em>+</em>G</div>
          <div className="gg-chat-head-text">
            <h1 className="gg-chat-title">Gild Crew</h1>
            <p className="gg-chat-status">
              <span className="gg-chat-dot" /> Automated assistant · replies instantly
            </p>
          </div>
          <button type="button" className="gg-chat-restart" onClick={restart} title="Start a new conversation">
            <FiRotateCcw /> <span>New chat</span>
          </button>
        </header>

        {/* Messages */}
        <div className="gg-chat-list" ref={listRef} role="log" aria-live="polite">
          <p className="gg-chat-day">Today</p>

          {messages.map((m) => (
            <div key={m.id} className={`gg-msg gg-msg--${m.from}`}>
              {m.from === "bot" && <div className="gg-msg-avatar" aria-hidden="true">G</div>}
              <div className="gg-msg-body">
                <div className="gg-msg-bubble">{m.text}</div>
                {m.actions?.length > 0 && (
                  <div className="gg-msg-actions">
                    {m.actions.map((a) => (
                      <Link key={a.to + a.label} to={a.to} className="gg-msg-action">
                        {a.label} <FiArrowUpRight />
                      </Link>
                    ))}
                  </div>
                )}
                <span className="gg-msg-time">{formatTime(m.at)}</span>
              </div>
            </div>
          ))}

          {typing && (
            <div className="gg-msg gg-msg--bot">
              <div className="gg-msg-avatar" aria-hidden="true">G</div>
              <div className="gg-msg-bubble gg-typing" aria-label="Gild Crew is typing">
                <span /><span /><span />
              </div>
            </div>
          )}
        </div>

        {/* Quick replies */}
        {lastIsBot && !typing && (
          <div className="gg-chat-quick" aria-label="Suggested topics">
            {QUICK_REPLIES.map((q) => (
              <button type="button" key={q} className="gg-chat-chip" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          className="gg-chat-compose"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <label htmlFor="gg-chat-input" className="gg-sr-only">Your message</label>
          <input
            id="gg-chat-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about orders, delivery, payments, scents…"
            autoComplete="off"
            maxLength={500}
          />
          <button type="submit" className="gg-chat-send" disabled={!input.trim() || typing} aria-label="Send message">
            <FiSend />
          </button>
        </form>
      </section>
    </div>
  );
}
