"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Supabase's `resetPasswordForEmail` redirect link contains a token in the
  // URL hash; the Supabase browser client (via @supabase/ssr) automatically
  // detects it and establishes a temporary "recovery" session on this page
  // as soon as the client is initialized — no manual handling needed here.
  // We just need to be signed in under that recovery session for the
  // /api/auth/reset-password call below to succeed.

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.error?.message ?? "That reset link may have expired. Request a new one.");
        return;
      }

      setDone(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--offwhite)", padding: 24 }}>
      <div style={{ background: "#fff", borderRadius: 22, padding: 36, width: "100%", maxWidth: 400, boxShadow: "0 30px 60px -30px rgba(15,23,42,.25)" }}>
        <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.6rem", marginBottom: 6 }}>Set a new password</h1>
        {done ? (
          <p style={{ color: "#15803d", fontSize: ".92rem" }}>Password updated — taking you to log in...</p>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
            <input
              type="password"
              placeholder="New password (min. 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ border: "1px solid #E2E8F0", borderRadius: 12, padding: "12px 14px", fontSize: ".9rem", fontFamily: "'DM Sans', sans-serif", outline: "none" }}
            />
            {error && <p style={{ color: "#DC2626", fontSize: ".85rem" }}>{error}</p>}
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
