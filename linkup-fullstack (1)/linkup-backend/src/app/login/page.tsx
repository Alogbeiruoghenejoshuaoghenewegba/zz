"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json?.error?.message ?? "Invalid email or password.");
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

  async function handleForgotPassword() {
    if (!email) {
      setError("Enter your email above first, then tap 'Forgot password'.");
      return;
    }
    setError(null);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setForgotSent(true);
  }

  return (
    <main style={authPageStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.6rem", marginBottom: 6 }}>
          Welcome back
        </h1>
        <p style={{ color: "var(--text-soft)", fontSize: ".92rem", marginBottom: 24 }}>
          Good to see you again.
        </p>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input style={inputStyle} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input style={inputStyle} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p style={{ color: "#DC2626", fontSize: ".85rem" }}>{error}</p>}
          {forgotSent && <p style={{ color: "#15803d", fontSize: ".85rem" }}>If that email is registered, a reset link is on its way.</p>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? "Signing in..." : "Log In"}
          </button>
          <button type="button" onClick={handleForgotPassword} style={{ background: "none", border: "none", color: "var(--text-soft)", fontSize: ".8rem", cursor: "pointer", textAlign: "center" }}>
            Forgot password?
          </button>
        </form>
        <p style={{ fontSize: ".85rem", color: "var(--text-soft)", marginTop: 18, textAlign: "center" }}>
          New here? <Link href="/signup" style={{ color: "var(--green)", fontWeight: 600 }}>Join Team 300</Link>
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
