"use client";

import { useEffect, useState } from "react";

interface DashboardData {
  userCount: number;
  activeUserCount: number;
  messageCount: number;
  eventCount: number;
  upcomingEventCount: number;
  reflectionCount: number;
  openReports: number;
  recentUsers: { id: string; email: string; createdAt: string; profile: { nickname: string } | null }[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const res = await fetch("/api/admin/dashboard", { credentials: "include" });
    const json = await res.json();
    if (!res.ok) {
      setError(json?.error?.message ?? "Admin access required.");
      return;
    }
    setData(json.data);
  }

  if (error) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#DC2626" }}>{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "var(--text-soft)" }}>Loading...</p>
      </main>
    );
  }

  const stats = [
    { label: "Total Users", value: data.userCount },
    { label: "Active Users", value: data.activeUserCount },
    { label: "Messages Sent", value: data.messageCount },
    { label: "Total Events", value: data.eventCount },
    { label: "Upcoming Events", value: data.upcomingEventCount },
    { label: "Reflections Published", value: data.reflectionCount },
    { label: "Open Reports", value: data.openReports },
  ];

  return (
    <main style={{ minHeight: "100vh", background: "var(--offwhite)", padding: "60px 24px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.8rem", marginBottom: 24 }}>
          Admin Dashboard
        </h1>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 36 }}>
          {stats.map((s) => (
            <div key={s.label} style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 12px 30px -18px rgba(15,23,42,.2)" }}>
              <div style={{ fontSize: "1.7rem", fontWeight: 800, fontFamily: "Manrope, sans-serif" }}>{s.value}</div>
              <div style={{ fontSize: ".78rem", color: "var(--text-soft)", fontWeight: 600, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 12 }}>Recent Signups</h2>
        <div style={{ background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 12px 30px -18px rgba(15,23,42,.2)" }}>
          {data.recentUsers.map((u) => (
            <div key={u.id} style={{ display: "flex", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #F1F5F9" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: ".88rem" }}>{u.profile?.nickname ?? "(no nickname yet)"}</div>
                <div style={{ fontSize: ".76rem", color: "var(--text-soft)" }}>{u.email}</div>
              </div>
              <div style={{ fontSize: ".76rem", color: "var(--text-soft)" }}>{new Date(u.createdAt).toLocaleDateString()}</div>
            </div>
          ))}
        </div>

        <p style={{ fontSize: ".78rem", color: "var(--text-soft)", marginTop: 20 }}>
          Full content management (create/edit events and reflections from this UI, moderate
          reports, manage roles) isn&apos;t built yet — the APIs exist (<code>POST /api/events</code>,
          <code> POST /api/reflections</code>, etc.) and are admin-gated, but there's no form UI
          for them here yet. That's the next piece to add.
        </p>
      </div>
    </main>
  );
}
