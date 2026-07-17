"use client";

import { useEffect, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface Room {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  memberCount: number;
  isJoined: boolean;
}

interface RoomMessage {
  id: string;
  content: string;
  createdAt: string;
  userId: string | null;
  imageUrl: string | null;
  replyToId: string | null;
  replyTo?: { content: string; user: { profile: { nickname: string } | null } } | null;
  user: { profile: { nickname: string } | null } | null;
  reactions: { emoji: string; userId: string }[];
}

export default function CommunityRooms({ currentUserId }: { currentUserId: string }) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [roomSessionId, setRoomSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [replyTo, setReplyTo] = useState<RoomMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const bodyRef = useRef<HTMLDivElement>(null);
  const supabase = useRef(createSupabaseBrowserClient());

  useEffect(() => {
    loadRooms();
  }, []);

  async function loadRooms() {
    setLoading(true);
    try {
      const res = await fetch("/api/communities", { credentials: "include" });
      const json = await res.json();
      setRooms(json.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  async function openRoom(room: Room) {
    setActiveRoom(room);
    setMessages([]);
    setRoomSessionId(null);

    if (!room.isJoined) {
      await fetch(`/api/communities/${room.id}/join`, { method: "POST", credentials: "include" });
    }

    const res = await fetch(`/api/communities/${room.id}/messages`, { credentials: "include" });
    const json = await res.json();
    setMessages(json.data?.messages ?? []);
    setRoomSessionId(json.data?.roomSessionId ?? null);
    setTimeout(() => bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }), 50);
  }

  // ---- realtime subscription: no polling ----
  useEffect(() => {
    if (!roomSessionId) return;

    const channel = supabase.current
      .channel(`room:${roomSessionId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `chat_session_id=eq.${roomSessionId}` },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id as string,
                content: row.content as string,
                createdAt: row.created_at as string,
                userId: row.user_id as string | null,
                imageUrl: row.image_url as string | null,
                replyToId: row.reply_to_id as string | null,
                user: null, // realtime payload doesn't include the join; fine for own messages, refetch for full fidelity if needed
                reactions: [],
              },
            ];
          });
          bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
        }
      )
      .subscribe();

    return () => {
      supabase.current.removeChannel(channel);
    };
  }, [roomSessionId]);

  async function sendMessage() {
    if (!activeRoom || !input.trim()) return;
    const content = input.trim();
    setInput("");
    const replyToId = replyTo?.id;
    setReplyTo(null);

    await fetch(`/api/communities/${activeRoom.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ content, replyToId }),
    });
    // no local optimistic push needed — the Realtime INSERT event above
    // delivers it back to us (and everyone else) the moment it lands
  }

  async function react(messageId: string, emoji: string) {
    await fetch(`/api/messages/${messageId}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ emoji }),
    });
  }

  if (activeRoom) {
    return (
      <div className="link-nickname-wrap" style={{ padding: 0 }}>
        <button className="link-back" onClick={() => setActiveRoom(null)}>&larr; Back to rooms</button>
        <div className="link-room-meta">
          <div className="link-row-sub">{activeRoom.icon} {activeRoom.name}</div>
          <div className="link-room-online"><span className="dot" />Live</div>
        </div>
        <div ref={bodyRef} style={{ maxHeight: 260, overflowY: "auto", marginBottom: 10 }}>
          {messages.map((m) => (
            <div key={m.id} className={`link-msg-wrap${m.userId === currentUserId ? " own" : ""}`}>
              {m.userId !== currentUserId && (
                <div className="link-msg-name">{m.user?.profile?.nickname ?? "Someone"}</div>
              )}
              <div className={`link-msg ${m.userId === currentUserId ? "user" : "bot"}`}>
                {m.replyTo && (
                  <div className="link-msg-reply-quote">
                    ↩ {m.replyTo.user?.profile?.nickname ?? "Someone"}: {m.replyTo.content.slice(0, 40)}
                  </div>
                )}
                {m.content}
                {m.imageUrl && <img className="link-msg-img" src={m.imageUrl} alt="Shared" />}
              </div>
              <div className="link-msg-actions">
                <button onClick={() => react(m.id, "❤️")}>❤️</button>
                <button onClick={() => setReplyTo(m)}>↩ Reply</button>
              </div>
            </div>
          ))}
        </div>
        {replyTo && (
          <div className="link-reply-banner">
            <span>↩ {replyTo.content.slice(0, 40)}</span>
            <button onClick={() => setReplyTo(null)}>&times;</button>
          </div>
        )}
        <div style={{ display: "flex", gap: 8 }}>
          <input
            className="link-input"
            placeholder={`Message ${activeRoom.name}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button className="link-send" onClick={sendMessage}>➤</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="link-section-title">Live Community Spaces</div>
      {loading && <p className="link-row-sub">Loading rooms...</p>}
      {rooms.map((room) => (
        <div key={room.id} className="link-row-card" onClick={() => openRoom(room)}>
          <div className="link-row-icon">{room.icon}</div>
          <div className="link-row-body">
            <div className="link-row-title">{room.name}</div>
            <div className="link-row-sub">{room.description}</div>
          </div>
          <div className="link-row-badge">{room.memberCount}</div>
        </div>
      ))}
    </div>
  );
}
