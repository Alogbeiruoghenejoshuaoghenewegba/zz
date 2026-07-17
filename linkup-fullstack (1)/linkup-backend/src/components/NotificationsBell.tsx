"use client";

import { useEffect, useState } from "react";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // lightweight periodic refresh for the badge count
    return () => clearInterval(interval);
  }, []);

  async function load() {
    try {
      const res = await fetch("/api/notifications", { credentials: "include" });
      if (!res.ok) return; // not logged in — bell just stays quiet
      const json = await res.json();
      setItems(json.data?.items ?? []);
      setUnreadCount(json.data?.unreadCount ?? 0);
      setLoaded(true);
    } catch {
      // ignore — bell fails silently rather than breaking the page
    }
  }

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH", credentials: "include" });
    setUnreadCount(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  if (!loaded) return null; // don't show a bell to logged-out visitors

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          fontSize: "1.2rem",
          position: "relative",
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: -4,
              right: -6,
              background: "#DC2626",
              color: "#fff",
              fontSize: ".62rem",
              fontWeight: 700,
              borderRadius: "100px",
              padding: "1px 5px",
              minWidth: 16,
              textAlign: "center",
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: 36,
            right: 0,
            width: 300,
            maxHeight: 360,
            overflowY: "auto",
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 20px 50px -20px rgba(15,23,42,.35)",
            padding: 12,
            zIndex: 200,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong style={{ fontSize: ".85rem" }}>Notifications</strong>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                style={{ background: "none", border: "none", color: "var(--green)", fontSize: ".72rem", fontWeight: 600, cursor: "pointer" }}
              >
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 && <p style={{ fontSize: ".8rem", color: "var(--text-soft)" }}>Nothing yet.</p>}
          {items.map((n) => (
            <div
              key={n.id}
              style={{
                padding: "10px 8px",
                borderBottom: "1px solid #F1F5F9",
                background: n.isRead ? "transparent" : "var(--mint)",
                borderRadius: 8,
                marginBottom: 4,
              }}
            >
              <div style={{ fontSize: ".8rem", fontWeight: 700 }}>{n.title}</div>
              {n.body && <div style={{ fontSize: ".74rem", color: "var(--text-soft)", marginTop: 2 }}>{n.body}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
