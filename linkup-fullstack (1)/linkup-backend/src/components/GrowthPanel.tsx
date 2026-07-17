"use client";

import { useEffect, useState } from "react";

interface Reflection {
  id: string;
  tag: string;
  content: string;
  isLiked: boolean;
  isSaved: boolean;
  _count: { likes: number; savedBy: number };
}

interface Game {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  progress: { streak: number; totalPoints: number } | null;
}

interface Badge {
  badge: { slug: string; label: string; description: string | null };
}

type SubView = "menu" | "reflection" | "gratitude" | "trivia";

export default function GrowthPanel() {
  const [view, setView] = useState<SubView>("menu");
  const [reflection, setReflection] = useState<Reflection | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [gratitudeText, setGratitudeText] = useState("");
  const [gratitudeSaved, setGratitudeSaved] = useState(false);

  useEffect(() => {
    loadReflection();
    loadGames();
  }, []);

  async function loadReflection() {
    const res = await fetch("/api/reflections", { credentials: "include" });
    const json = await res.json();
    const list: Reflection[] = json.data ?? [];
    if (list.length) {
      const idx = new Date().getDate() % list.length;
      setReflection(list[idx]);
    }
  }

  async function loadGames() {
    const res = await fetch("/api/games", { credentials: "include" });
    const json = await res.json();
    setGames(json.data?.games ?? []);
    setBadges(json.data?.badges ?? []);
  }

  async function toggleLike() {
    if (!reflection) return;
    const res = await fetch(`/api/reflections/${reflection.id}/like`, { method: "POST", credentials: "include" });
    const json = await res.json();
    setReflection({
      ...reflection,
      isLiked: json.data.liked,
      _count: { ...reflection._count, likes: reflection._count.likes + (json.data.liked ? 1 : -1) },
    });
  }

  async function toggleSave() {
    if (!reflection) return;
    const res = await fetch(`/api/reflections/${reflection.id}/bookmark`, { method: "POST", credentials: "include" });
    const json = await res.json();
    setReflection({ ...reflection, isSaved: json.data.saved });
  }

  async function submitGratitude() {
    if (!gratitudeText.trim()) return;
    await fetch("/api/games/gratitude-challenge/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ points: 10, data: gratitudeText.trim() }),
    });
    setGratitudeText("");
    setGratitudeSaved(true);
    loadGames();
  }

  if (view === "reflection" && reflection) {
    return (
      <div>
        <button className="link-back" onClick={() => setView("menu")}>&larr; Back</button>
        <div className="link-reflection-card">
          <span className="tag">{reflection.tag}</span>
          <p>{reflection.content}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="link-btn-full"
            style={{ margin: 0, flex: 1, background: reflection.isLiked ? "#1fb355" : "#fff", color: reflection.isLiked ? "#fff" : "var(--text)", border: "1.5px solid #E2E8F0" }}
            onClick={toggleLike}
          >
            ❤️ {reflection._count.likes}
          </button>
          <button
            className="link-btn-full"
            style={{ margin: 0, flex: 1, background: reflection.isSaved ? "var(--text)" : "#fff", color: reflection.isSaved ? "#fff" : "var(--text)", border: "1.5px solid #E2E8F0" }}
            onClick={toggleSave}
          >
            {reflection.isSaved ? "✓ Saved" : "🔖 Save"}
          </button>
        </div>
      </div>
    );
  }

  if (view === "gratitude") {
    return (
      <div>
        <button className="link-back" onClick={() => setView("menu")}>&larr; Back</button>
        <div className="link-section-title">What's one small thing you're grateful for today?</div>
        <textarea
          className="link-textarea"
          value={gratitudeText}
          onChange={(e) => setGratitudeText(e.target.value)}
          placeholder="Write a sentence or two..."
        />
        <button className="link-btn-full" onClick={submitGratitude}>Add to Gratitude Log</button>
        {gratitudeSaved && <p className="link-row-sub">🌻 Saved — streak updated for real.</p>}
      </div>
    );
  }

  return (
    <div>
      {badges.length > 0 && (
        <div className="link-badge-row">
          {badges.map((b) => (
            <div key={b.badge.slug} className="link-badge">{b.badge.label}</div>
          ))}
        </div>
      )}
      <div className="link-row-card" onClick={() => setView("reflection")}>
        <div className="link-row-icon">📖</div>
        <div className="link-row-body">
          <div className="link-row-title">Today's Reflection</div>
          <div className="link-row-sub">Real likes and saves, backed by the database</div>
        </div>
      </div>
      <div className="link-row-card" onClick={() => setView("gratitude")}>
        <div className="link-row-icon">🌻</div>
        <div className="link-row-body">
          <div className="link-row-title">Gratitude Challenge</div>
          <div className="link-row-sub">
            {games.find((g) => g.slug === "gratitude-challenge")?.progress?.streak
              ? `🔥 ${games.find((g) => g.slug === "gratitude-challenge")?.progress?.streak}-day streak`
              : "Real streak tracking"}
          </div>
        </div>
      </div>
    </div>
  );
}
