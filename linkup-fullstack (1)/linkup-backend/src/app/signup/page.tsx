"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, nickname }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.error?.message ?? "Something went wrong. Please try again.");
        return;
      }

      if (json.data?.needsEmailVerification) {
        setInfo("You're almost in — check your email to verify your account, then log in.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={authPageStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.6rem", marginBottom: 6 }}>
          Join Team 300
        </h1>
        <p style={{ color: "var(--text-soft)", fontSize: ".92rem", marginBottom: 24 }}>
          A few seconds and you're in. No pressure, just people.
        </p>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input style={inputStyle} type="text" placeholder="Nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
          <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input style={inputStyle} type="password" placeholder="Password (min. 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p style={{ color: "#DC2626", fontSize: ".85rem" }}>{error}</p>}
          {info && <p style={{ color: "#15803d", fontSize: ".85rem" }}>{info}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>
        <p style={{ fontSize: ".85rem", color: "var(--text-soft)", marginTop: 18, textAlign: "center" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--green)", fontWeight: 600 }}>Log in</Link>
        </p>
      </div>
    </main>
  );
}

const authPageStyle: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--offwhite)",
  padding: 24,
};

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 22,
  padding: 36,
  width: "100%",
  maxWidth: 400,
  boxShadow: "0 30px 60px -30px rgba(15,23,42,.25)",
};

const inputStyle: React.CSSProperties = {
  border: "1px solid #E2E8F0",
  borderRadius: 12,
  padding: "12px 14px",
  fontSize: ".9rem",
  fontFamily: "'DM Sans', sans-serif",
  outline: "none",
};
