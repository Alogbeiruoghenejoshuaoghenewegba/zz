import Image from "next/image";
import Link from "next/link";
import LinkCompanion from "@/components/LinkCompanion";
import ScrollReveal from "@/components/ScrollReveal";
import NotificationsBell from "@/components/NotificationsBell";

export default function HomePage() {
  return (
    <>
      <ScrollReveal />
      <nav className="nav" id="nav">
        <div className="logo">
          Link<span>Up</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <NotificationsBell />
          <Link href="/signup" className="nav-cta">
            Join Team 300
          </Link>
        </div>
      </nav>

      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="eyebrow reveal">Team 300 &middot; House on the Rock</div>
        <h1 className="reveal">You Don&apos;t Have to Go Through Life Alone.</h1>
        <p className="sub reveal">
          Some days feel heavier than others. Whether you&apos;re carrying anxiety, pressure,
          loneliness, self-doubt, or questions about your future, you don&apos;t have to face them
          by yourself. LinkUp is a community where friendships grow, hope is restored, and everyone
          has a place to belong.
        </p>
        <div className="btn-row reveal">
          <Link href="/signup" className="btn btn-primary">Join Team 300</Link>
          <a href="#what-is-linkup" className="btn btn-ghost">Learn More</a>
        </div>
        <div className="hero-img-wrap reveal-img">
          <Image
            src="/images/hero.jpg"
            alt="A young person sitting alone, downcast, while others talk nearby"
            width={1800}
            height={1200}
            priority
          />
        </div>
      </section>

      <div style={{ position: "relative" }}>
        <div className="thread" style={{ height: "100%" }} />

        {/* ================= SECTION 1 — SILENT BATTLES ================= */}
        <section>
          <div className="section-inner split reverse">
            <div className="copy">
              <div className="section-label reveal">The Silent Battles</div>
              <h2 className="reveal">Most of what you&apos;re carrying, no one else can see.</h2>
              <p className="lede reveal">
                Anxious before class starts. Tired from pretending everything is fine. Comparing
                your behind-the-scenes to everyone else&apos;s highlight reel. Wondering if you&apos;re
                falling behind, or if you even belong. These battles are quiet — but they&apos;re
                real, and they&apos;re heavier to carry alone.
              </p>
            </div>
            <div className="visual reveal-img">
              <Image
                src="/images/silent-battles.jpg"
                alt="A young man sitting quietly, head in hand, overwhelmed"
                width={1800}
                height={1200}
              />
            </div>
          </div>
        </section>

        {/* ================= SECTION 2 — YOU'RE NOT ALONE ================= */}
        <section className="bg-offwhite">
          <div className="section-inner split">
            <div className="copy">
              <span className="feeling-chip reveal">Hope</span>
              <h2 className="reveal">You don&apos;t have to carry everything by yourself.</h2>
              <p className="lede reveal">
                Somewhere along the way, someone will actually listen — not to fix you, not to
                judge you, just to sit with you in it. That&apos;s what changes things. A voice
                that says &quot;me too.&quot; A hand that says &quot;keep going.&quot; A community
                that reminds you, again and again, that you were never meant to do this alone.
              </p>
            </div>
            <div className="visual reveal-img">
              <Image
                src="/images/not-alone.jpg"
                alt="A friend's hand on another's shoulder, a supportive moment outdoors"
                width={1800}
                height={1200}
              />
            </div>
          </div>
        </section>

        {/* ================= SECTION 3 — WHAT IS LINKUP ================= */}
        <section id="what-is-linkup">
          <div className="section-inner">
            <div className="section-label reveal" style={{ textAlign: "center" }}>What Is LinkUp?</div>
            <h2 className="reveal" style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 22px" }}>
              A place built for connection, not performance.
            </h2>
            <p className="lede reveal" style={{ textAlign: "center", margin: "0 auto 56px" }}>
              LinkUp brings young people together through real conversations, shared meals,
              icebreakers, and honest community — no pressure to be anything but yourself. It&apos;s
              where strangers become friends, and friends become family.
            </p>
            <div className="split reveal-img">
              <div className="visual">
                <Image src="/images/laugh.jpg" alt="Two friends laughing together" width={1800} height={1200} />
              </div>
              <div className="visual">
                <Image src="/images/workshop.jpg" alt="A group working together during a creative workshop" width={1800} height={1200} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION 4 — MEET TEAM 300 ================= */}
        <section className="bg-mint">
          <div className="section-inner">
            <div className="t300-grid">
              <div className="copy">
                <div className="section-label reveal">Meet Team 300</div>
                <h2 className="reveal">Before it&apos;s a programme, it&apos;s people.</h2>
                <p className="lede reveal" style={{ maxWidth: "100%" }}>
                  Team 300 is a tribe within House on the Rock, inspired by Judges 7:7 — a small,
                  committed group set apart for something bigger. Here, young people grow in faith,
                  build lifelong friendships, discover purpose, serve others, and become family.
                </p>
                <div className="verse reveal">
                  &quot;The Lord said to Gideon, &apos;With the three hundred men that lapped the
                  water I will save you.&apos;&quot; — Judges 7:7
                </div>
                <Link href="/signup" className="btn btn-primary reveal">Join Team 300</Link>
              </div>
              <div className="visual reveal-img">
                <Image src="/images/team-1.jpg" alt="Team 300 community gathered together" width={1200} height={800} />
                <Image src="/images/team-2.jpg" alt="A Team 300 member encouraging the group" width={1200} height={800} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION 5 — STORIES OF HOPE ================= */}
        <section className="bg-offwhite">
          <div className="section-inner">
            <div className="section-label reveal">Stories of Hope</div>
            <div className="testimonial reveal">
              <Image src="/images/testimony.jpg" alt="Portrait of a young woman smiling genuinely" width={1200} height={1200} />
              <div>
                <p className="quote">
                  &quot;I walked in not knowing anyone. I didn&apos;t leave the same person — I
                  left with people who actually know me.&quot;
                </p>
                <p className="quote-name">Member <span>&middot; LinkUp Community</span></p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= SECTION 6 — COMMUNITY MOMENTS ================= */}
        <section>
          <div className="section-inner">
            <div className="section-label reveal">Community Moments</div>
            <h2 className="reveal">This is what belonging looks like.</h2>
            <div className="gallery reveal-img">
              <a className="g1"><Image src="/images/team-1.jpg" alt="Community moment" fill sizes="40vw" style={{ objectFit: "cover" }} /></a>
              <a className="g2"><Image src="/images/workshop.jpg" alt="Community moment" fill sizes="40vw" style={{ objectFit: "cover" }} /></a>
              <a className="g3"><Image src="/images/testimony.jpg" alt="Community moment" fill sizes="20vw" style={{ objectFit: "cover" }} /></a>
              <a className="g4"><Image src="/images/team-2.jpg" alt="Community moment" fill sizes="20vw" style={{ objectFit: "cover" }} /></a>
              <a className="g5"><Image src="/images/gallery-panel.jpg" alt="Community moment" fill sizes="40vw" style={{ objectFit: "cover" }} /></a>
              <a className="g6"><Image src="/images/laugh.jpg" alt="Community moment" fill sizes="40vw" style={{ objectFit: "cover" }} /></a>
            </div>
          </div>
        </section>

        {/* ================= SECTION 7 — UPCOMING EVENTS ================= */}
        <section className="bg-mint">
          <div className="section-inner">
            <div className="section-label reveal">Upcoming Events</div>
            <h2 className="reveal">Come as you are.</h2>
            <div className="event-card reveal-img">
              <Image src="/images/event.jpg" alt="LinkUp Summer Camp event" width={1200} height={900} />
              <div className="event-body">
                <span className="event-date">Summer Camp</span>
                <h3>LinkUp Summer Camp</h3>
                <p>
                  A few days away from the noise — real conversations, new friendships, and space
                  to figure out what you actually believe. No pressure, just people.
                </p>
                <Link href="/signup" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
                  Reserve Your Spot
                </Link>
              </div>
            </div>
            <p style={{ fontSize: ".74rem", color: "var(--text-soft)", marginTop: 12 }}>
              Event registration is being wired up to a real events API next — for now this button
              takes you to sign up so we have your account ready.
            </p>
          </div>
        </section>
      </div>

      {/* ================= FINAL INVITATION ================= */}
      <section className="final" id="join">
        <Image src="/images/final.jpg" alt="Friends together, smiling and encouraging one another" fill sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="final-content">
          <div className="eyebrow reveal" style={{ color: "var(--green-2)" }}>LinkUp &middot; Team 300</div>
          <h2 className="reveal">There&apos;s a Place for You Here.</h2>
          <p className="reveal">
            Whatever you&apos;re carrying, you don&apos;t have to carry it alone. Come meet people
            who will remind you what it feels like to belong — and become part of the LinkUp family.
          </p>
          <div className="btn-row reveal" style={{ justifyContent: "center" }}>
            <Link href="/signup" className="btn btn-primary">Join Team 300 Today</Link>
          </div>
        </div>
      </section>

      <footer>
        <strong>LinkUp</strong> &middot; a Team 300 initiative &middot; House on the Rock &middot; Judges 7:7
      </footer>

      <LinkCompanion />
    </>
  );
}
