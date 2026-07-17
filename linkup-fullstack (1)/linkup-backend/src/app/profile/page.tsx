"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface Profile {
  nickname: string;
  bio: string | null;
  avatarUrl: string | null;
  interests: string[];
  moodStreak: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const res = await fetch("/api/users/me", { credentials: "include" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const json = await res.json();
    const p = json.data?.profile as Profile | null;
    if (p) {
      setProfile(p);
      setNickname(p.nickname);
      setBio(p.bio ?? "");
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", "avatar");

      const res = await fetch("/api/upload", { method: "POST", credentials: "include", body: formData });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json?.error?.message ?? "Upload failed.");
        return;
      }
      setProfile((p) => (p ? { ...p, avatarUrl: json.data.url } : p));
      setMessage("Profile photo updated.");
    } catch {
      setMessage("Couldn't reach the server.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ nickname, bio }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json?.error?.message ?? "Couldn't save changes.");
        return;
      }
      setMessage("Saved.");
    } catch {
      setMessage("Couldn't reach the server.");
    } finally {
      setSaving(false);
    }
  }

  if (!profile) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-soft)" }}>Loading...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "var(--offwhite)", padding: "60px 24px" }}>
      <div style={{ maxWidth: 440, margin: "0 auto", background: "#fff", borderRadius: 22, padding: 36, boxShadow: "0 30px 60px -30px rgba(15,23,42,.25)" }}>
        <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.5rem", marginBottom: 24 }}>
          Your Profile
        </h1>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              background: profile.avatarUrl ? `url(${profile.avatarUrl}) center/cover` : "linear-gradient(135deg, var(--green), var(--green-2))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: "1.6rem",
              cursor: "pointer",
              marginBottom: 10,
            }}
          >
            {!profile.avatarUrl && profile.nickname.charAt(0).toUpperCase()}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{ background: "none", border: "none", color: "var(--green)", fontSize: ".82rem", fontWeight: 600, cursor: "pointer" }}
          >
            {uploading ? "Uploading..." : "Change photo"}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "none" }} />
        </div>

        {profile.moodStreak > 0 && (
          <div style={{ textAlign: "center", marginBottom: 20, fontSize: ".85rem", color: "var(--text-soft)" }}>
            🔥 {profile.moodStreak}-day streak
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <label style={{ fontSize: ".78rem", fontWeight: 700, color: "var(--text-soft)" }}>Nickname</label>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            style={{ border: "1px solid #E2E8F0", borderRadius: 12, padding: "12px 14px", fontSize: ".9rem" }}
          />
          <label style={{ fontSize: ".78rem", fontWeight: 700, color: "var(--text-soft)" }}>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={280}
            rows={3}
            style={{ border: "1px solid #E2E8F0", borderRadius: 12, padding: "12px 14px", fontSize: ".9rem", resize: "vertical" }}
          />
          {message && <p style={{ fontSize: ".82rem", color: message === "Saved." || message.includes("updated") ? "#15803d" : "#DC2626" }}>{message}</p>}
          <button className="btn btn-primary" type="submit" disabled={saving} style={{ marginTop: 8 }}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
