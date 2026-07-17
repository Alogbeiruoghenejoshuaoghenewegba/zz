"use client";

import { useEffect, useState } from "react";

interface EventItem {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  location: string | null;
  _count: { registrations: number };
}

export default function EventsPanel() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [myRegistrations, setMyRegistrations] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/events", { credentials: "include" });
      const json = await res.json();
      setEvents(json.data ?? []);
    } finally {
      setLoading(false);
    }
  }

  async function toggleRegister(eventId: string, isRegistered: boolean) {
    setBusyId(eventId);
    try {
      if (isRegistered) {
        await fetch(`/api/events/${eventId}/register`, { method: "DELETE", credentials: "include" });
        setMyRegistrations((prev) => {
          const next = new Set(prev);
          next.delete(eventId);
          return next;
        });
      } else {
        const res = await fetch(`/api/events/${eventId}/register`, { method: "POST", credentials: "include" });
        if (res.ok) {
          setMyRegistrations((prev) => new Set(prev).add(eventId));
        }
      }
      load();
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="link-row-sub">Loading events...</p>;

  if (events.length === 0) {
    return <p className="link-row-sub">No upcoming events yet — check back soon, or an admin can add one from the admin dashboard.</p>;
  }

  return (
    <div>
      <div className="link-section-title">Upcoming Events</div>
      {events.map((ev) => {
        const isRegistered = myRegistrations.has(ev.id);
        return (
          <div key={ev.id} className="link-event-card">
            <span className="link-event-date-badge">{new Date(ev.startsAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
            <h4>{ev.title}</h4>
            <p>{ev.description}</p>
            <div className="link-attendees">{ev._count.registrations} going</div>
            <div className="link-event-actions">
              <button
                className={`link-rsvp-btn${isRegistered ? " going" : ""}`}
                disabled={busyId === ev.id}
                onClick={() => toggleRegister(ev.id, isRegistered)}
              >
                {isRegistered ? "✓ Going" : "RSVP"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
