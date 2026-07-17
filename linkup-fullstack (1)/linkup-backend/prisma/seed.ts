import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding communities...");
  const communities = [
    { slug: "study", icon: "📚", name: "Study Circle", description: "Focus sessions & study support" },
    { slug: "creative", icon: "🎨", name: "Creative Hub", description: "Art, writing, music, ideas" },
    { slug: "gamers", icon: "🎮", name: "Gamers Lounge", description: "Talk games, find teammates" },
    { slug: "prayer", icon: "🙏", name: "Prayer Room", description: "Share requests, pray for each other" },
    { slug: "hangout", icon: "💬", name: "General Hangout", description: "Just talk, no agenda" },
    { slug: "music", icon: "🎵", name: "Music Corner", description: "What are you listening to?" },
    { slug: "sports", icon: "⚽", name: "Sports Hub", description: "Talk teams, games, fitness" },
    { slug: "career", icon: "💼", name: "Career & School", description: "Advice, motivation, plans" },
  ];
  for (const c of communities) {
    await prisma.community.upsert({ where: { slug: c.slug }, create: c, update: c });
  }

  console.log("Seeding games...");
  const games = [
    { slug: "gratitude-challenge", name: "Daily Gratitude Challenge", description: "One gratitude prompt a day." },
    { slug: "reflection-journal", name: "Reflection Journal", description: "Private, freeform journaling." },
    { slug: "conversation-cards", name: "Conversation Starter Cards", description: "Shuffle a prompt to talk about." },
    { slug: "community-trivia", name: "Community Trivia", description: "One question a day, see how the group answered." },
    { slug: "kindness-missions", name: "Kindness Missions", description: "Small daily acts of kindness." },
  ];
  for (const g of games) {
    await prisma.game.upsert({ where: { slug: g.slug }, create: g, update: g });
  }

  console.log("Seeding badges...");
  const badges = [
    { slug: "streak-3", label: "🔥 3-Day Streak", description: "Checked in 3 days in a row." },
    { slug: "streak-7", label: "🌟 7-Day Streak", description: "Checked in 7 days in a row." },
    { slug: "streak-14", label: "💎 2-Week Streak", description: "Checked in 14 days in a row." },
    { slug: "streak-30", label: "👑 30-Day Streak", description: "Checked in 30 days in a row." },
    { slug: "first-journal", label: "📓 First Entry", description: "Wrote your first journal entry." },
    { slug: "kind-heart", label: "💚 Kind Heart", description: "Completed a kindness mission." },
  ];
  for (const b of badges) {
    await prisma.badge.upsert({ where: { slug: b.slug }, create: b, update: b });
  }

  console.log("Seeding sample daily reflections...");
  const reflections = [
    { tag: "Today's Reflection", content: "You don't have to have it all figured out today. You just have to take the next small step. That's enough." },
    { tag: "Gratitude Prompt", content: "Name one small thing that went right this week — even something tiny. Small good things add up." },
    { tag: "Gentle Reminder", content: "Rest isn't something you have to earn. You're allowed to slow down, even on a normal day." },
    { tag: "Journal Prompt", content: "What's one thing you're proud of yourself for, even if no one else noticed it?" },
    { tag: "Encouragement", content: "You are not behind. You are not too much. You are exactly where you need to be to take your next step." },
    { tag: "Small Act of Kindness", content: "Send one message today just to check on someone — not because you have to, but because you can." },
    { tag: "Verse for Today", content: "\"Cast all your anxiety on Him because He cares for you.\" — 1 Peter 5:7. You were never meant to carry it alone." },
  ];
  for (let i = 0; i < reflections.length; i++) {
    const scheduledAt = new Date();
    scheduledAt.setDate(scheduledAt.getDate() + i);
    await prisma.dailyReflection.create({
      data: { ...reflections[i], scheduledAt, publishedAt: i === 0 ? new Date() : null },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
