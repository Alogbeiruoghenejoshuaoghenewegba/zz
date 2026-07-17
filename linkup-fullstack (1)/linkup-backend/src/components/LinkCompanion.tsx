"use client";

import { useEffect, useRef, useState } from "react";
import CommunityRooms from "./CommunityRooms";
import GrowthPanel from "./GrowthPanel";
import EventsPanel from "./EventsPanel";

interface SessionUser {
  id: string;
  email: string;
  profile: { nickname: string } | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type View = "auth" | "home" | "chat" | "growth" | "community" | "events";

export default function LinkCompanion() {
  const [open, setOpen] = useState(false);
  const [nudgeVisible, setNudgeVisible] = useState(false);
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined); // undefined = loading
  const [view, setView] = useState<View>("home");

  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authNickname, setAuthNickname] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [mood, setMood] = useState<"great" | "okay" | "low" | "struggling" | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [streamError, setStreamError] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // ---- load session on mount ----
  useEffect(() => {
    fetchSession();
    const t = setTimeout(() => {
      if (!open) setNudgeVisible(true);
    }, 20000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchSession() {
    try {
      const res = await fetch("/api/auth/session", { credentials: "include" });
      const json = await res.json();
      setUser(json.data ?? null);
    } catch {
      setUser(null);
    }
  }

  function openPanel() {
    setOpen(true);
    setNudgeVisible(false);
  }

  // ---- auth ----
  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body =
        authMode === "login"
          ? { email: authEmail, password: authPassword }
          : { email: authEmail, password: authPassword, nickname: authNickname };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const json = await res.json();

      if (!res.ok) {
        setAuthError(json?.error?.message ?? "Something went wrong. Please try again.");
        return;
      }

      if (authMode === "signup" && json.data?.needsEmailVerification) {
        setAuthError("Check your email to verify your account, then log in.");
        setAuthMode("login");
        return;
      }

      await fetchSession();
      setView("home");
    } catch {
      setAuthError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
    setMessages([]);
    sessionIdRef.current = null;
    setView("home");
  }

  // ---- chat ----
  function startChat(prefill?: string) {
    setView("chat");
    if (messages.length === 0) {
      setMessages([
        {
          role: "assistant",
          content: user?.profile?.nickname
            ? `Hey ${user.profile.nickname} 👋 I'm really glad you're here. How has today been for you?`
            : "Hey 👋 I'm really glad you're here. How has today been for you?",
        },
      ]);
    }
    if (prefill) sendMessage(prefill);
  }

  async function sendMessage(text: string) {
    const content = text.trim();
    if (!content || sending) return;

    setStreamError(false);
    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setSending(true);

    // placeholder for the streaming assistant reply
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          content,
          mood: mood ?? undefined,
          sessionId: sessionIdRef.current ?? undefined,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Request failed");
      }

      const newSessionId = res.headers.get("X-Session-Id");
      if (newSessionId) sessionIdRef.current = newSessionId;

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => {
          const next = [...m];
          next[next.length - 1] = { role: "assistant", content: acc };
          return next;
        });
        bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
      }
    } catch {
      setStreamError(true);
      setMessages((m) => {
        const next = [...m];
        next[next.length - 1] = {
          role: "assistant",
          content: "I'm having trouble connecting right now, but I'm still here. Want to try again?",
        };
        return next;
      });
    } finally {
      setSending(false);
    }
  }

  function retryLast() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) {
      setMessages((m) => m.slice(0, -2)); // drop the failed exchange
      sendMessage(lastUser.content);
    }
  }

  const loggedIn = Boolean(user);
  const requiresAuth: View[] = ["chat", "growth", "community", "events"];
  const currentView: View =
    user === undefined ? "home" : !loggedIn && requiresAuth.includes(view) ? "auth" : view;

  return (
    <div id="link-root">
      <div className={`link-nudge${nudgeVisible ? " show" : ""}`}>
        <button className="link-nudge-close" onClick={() => setNudgeVisible(false)} aria-label="Dismiss">
          &times;
        </button>
        <strong style={{ fontFamily: "'Manrope',sans-serif", fontSize: ".95rem" }}>👋 Hi, I&apos;m Link.</strong>
        <p onClick={openPanel} style={{ cursor: "pointer" }}>
          If today&apos;s been a little overwhelming... I&apos;m really glad you found us. You
          don&apos;t have to go through life alone. What would help you today?
        </p>
      </div>

      <div className={`link-panel${open ? " open" : ""}`}>
        <div className="link-head">
          <div className="link-head-top">
            <div className="link-head-id">
              <div className="link-head-avatar">💚</div>
              <div>
                <div className="link-head-name">Link</div>
                <div className="link-head-status">
                  {loggedIn ? "here for you, always" : "sign in to save your conversation"}
                </div>
              </div>
            </div>
            <button className="link-head-btn" onClick={() => setOpen(false)} aria-label="Close">
              &times;
            </button>
          </div>
        </div>

        <div className="link-body" ref={bodyRef}>
          {user === undefined && <p className="link-row-sub">Loading...</p>}

          {currentView === "auth" && user !== undefined && (
            <AuthForm
              mode={authMode}
              setMode={setAuthMode}
              email={authEmail}
              setEmail={setAuthEmail}
              password={authPassword}
              setPassword={setAuthPassword}
              nickname={authNickname}
              setNickname={setAuthNickname}
              error={authError}
              loading={authLoading}
              onSubmit={handleAuthSubmit}
            />
          )}

          {currentView === "home" && user !== undefined && (
            <HomeView
              loggedIn={loggedIn}
              nickname={user?.profile?.nickname ?? null}
              mood={mood}
              setMood={setMood}
              onTalk={() => (loggedIn ? startChat() : setView("chat"))}
              onEncourage={() => (loggedIn ? startChat("I could really use some encouragement right now.") : setView("chat"))}
              onGrowth={() => setView("growth")}
              onCommunity={() => setView("community")}
              onEvents={() => setView("events")}
              onLogout={handleLogout}
            />
          )}

          {currentView === "chat" && loggedIn && (
            <ChatView messages={messages} sending={sending} streamError={streamError} onRetry={retryLast} />
          )}

          {currentView === "growth" && loggedIn && <GrowthPanel />}

          {currentView === "community" && loggedIn && user && <CommunityRooms currentUserId={user.id} />}

          {currentView === "events" && loggedIn && <EventsPanel />}
        </div>

        {currentView === "chat" && loggedIn && (
          <div className="link-input-row" style={{ display: "flex" }}>
            <input
              className="link-input"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
              maxLength={500}
            />
            <button className="link-send" onClick={() => sendMessage(input)} disabled={sending} aria-label="Send">
              ➤
            </button>
          </div>
        )}

        <div className="link-tabbar">
          <button className={`link-tab${currentView === "home" ? " active" : ""}`} onClick={() => setView("home")}>
            <span className="ic">🏠</span>
            <span className="tl">Home</span>
          </button>
          <button
            className={`link-tab${currentView === "chat" ? " active" : ""}`}
            onClick={() => (loggedIn ? startChat() : setView("chat"))}
          >
            <span className="ic">💬</span>
            <span className="tl">Talk</span>
          </button>
          <button className={`link-tab${currentView === "growth" ? " active" : ""}`} onClick={() => setView("growth")}>
            <span className="ic">🌱</span>
            <span className="tl">Growth</span>
          </button>
          <button className={`link-tab${currentView === "community" ? " active" : ""}`} onClick={() => setView("community")}>
            <span className="ic">👥</span>
            <span className="tl">Community</span>
          </button>
          <button className={`link-tab${currentView === "events" ? " active" : ""}`} onClick={() => setView("events")}>
            <span className="ic">📅</span>
            <span className="tl">Events</span>
          </button>
        </div>
      </div>

      <button className="link-bubble" onClick={openPanel}>
        <div className="link-avatar">💚</div>
        <span className="link-bubble-label">Talk to Link</span>
        <span className="link-bubble-dot" />
      </button>
    </div>
  );
}

function HomeView({
  loggedIn,
  nickname,
  mood,
  setMood,
  onTalk,
  onEncourage,
  onGrowth,
  onCommunity,
  onEvents,
  onLogout,
}: {
  loggedIn: boolean;
  nickname: string | null;
  mood: string | null;
  setMood: (m: "great" | "okay" | "low" | "struggling") => void;
  onTalk: () => void;
  onEncourage: () => void;
  onGrowth: () => void;
  onCommunity: () => void;
  onEvents: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <div className="link-greet">
        <h3>{nickname ? `Hey ${nickname} 👋` : "👋 Hi, I'm Link."}</h3>
        <p>
          {loggedIn
            ? "Whatever brought you here today, you're welcome. What would help you today?"
            : "Sign in so I can remember our conversations and actually be here for you long-term."}
        </p>
      </div>
      <div className="link-cards">
        <button className="link-card" onClick={onEncourage}>
          <span className="emoji">💚</span>
          <span className="label">I Need Encouragement</span>
        </button>
        <button className="link-card" onClick={onTalk}>
          <span className="emoji">💬</span>
          <span className="label">I Want Someone to Talk To</span>
        </button>
      </div>
      <div className="link-section-title">How are you feeling today?</div>
      <div className="link-mood-row">
        {[
          { m: "great" as const, e: "😊", l: "Great" },
          { m: "okay" as const, e: "🙂", l: "Okay" },
          { m: "low" as const, e: "😔", l: "A Little Low" },
          { m: "struggling" as const, e: "😞", l: "Struggling" },
        ].map((opt) => (
          <button
            key={opt.m}
            className="link-mood-btn"
            style={{ borderColor: mood === opt.m ? "var(--green)" : undefined }}
            onClick={() => setMood(opt.m)}
          >
            <span className="emoji">{opt.e}</span>
            <span className="label">{opt.l}</span>
          </button>
        ))}
      </div>
      <div className="link-section-title">Explore</div>
      <div className="link-spaces">
        <div className="link-space-chip" style={{ cursor: "pointer" }} onClick={onCommunity}>👥 Community</div>
        <div className="link-space-chip" style={{ cursor: "pointer" }} onClick={onGrowth}>🌱 Growth</div>
        <div className="link-space-chip" style={{ cursor: "pointer" }} onClick={onEvents}>📅 Events</div>
      </div>
      <p className="link-row-sub" style={{ marginTop: 4 }}>
        Still building out: file uploads for chat images, full admin content management, and a
        friends/DM system. Everything else here is live.
      </p>
      {loggedIn && (
        <button className="link-back" onClick={onLogout} style={{ marginTop: 10 }}>
          Log out
        </button>
      )}
    </>
  );
}

function ChatView({
  messages,
  sending,
  streamError,
  onRetry,
}: {
  messages: ChatMessage[];
  sending: boolean;
  streamError: boolean;
  onRetry: () => void;
}) {
  return (
    <>
      {messages.map((m, i) => (
        <div key={i} className={`link-msg ${m.role === "user" ? "user" : "bot"}`}>
          {m.content || (sending && i === messages.length - 1 ? "..." : "")}
        </div>
      ))}
      {streamError && (
        <button className="link-card" style={{ width: "100%" }} onClick={onRetry}>
          <span className="label">🔁 Retry</span>
        </button>
      )}
    </>
  );
}

function AuthForm({
  mode,
  setMode,
  email,
  setEmail,
  password,
  setPassword,
  nickname,
  setNickname,
  error,
  loading,
  onSubmit,
}: {
  mode: "login" | "signup";
  setMode: (m: "login" | "signup") => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  nickname: string;
  setNickname: (v: string) => void;
  error: string | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <div>
      <div className="link-greet">
        <h3>{mode === "login" ? "Welcome back" : "Let's get you set up"}</h3>
        <p>
          {mode === "login"
            ? "Sign in so Link can remember your conversations."
            : "Just an email and a nickname — takes a few seconds."}
        </p>
      </div>
      <form onSubmit={onSubmit} className="link-nickname-wrap" style={{ padding: 0 }}>
        {mode === "signup" && (
          <input
            type="text"
            placeholder="Nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p style={{ color: "#DC2626", fontSize: ".76rem", marginTop: -4 }}>{error}</p>}
        <button className="link-btn-full" type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Log In" : "Create Account"}
        </button>
      </form>
      <button
        className="link-back"
        onClick={() => setMode(mode === "login" ? "signup" : "login")}
        type="button"
      >
        {mode === "login" ? "New here? Create an account" : "Already have an account? Log in"}
      </button>
    </div>
  );
}
