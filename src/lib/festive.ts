// Secret Santa, tabriklar va viktorina: barcha maxfiylik qoidalari shu yerda.
import { randomInt, randomUUID } from "node:crypto";
import { getDb, listFamilyMembers } from "@/lib/db";
import { isRevealUnlockedAt } from "@/lib/time-gate";
import { QUIZ_QUESTION_COUNT } from "@/lib/quiz-questions";
import { SANTA_EXCLUDED_IDS } from "@/lib/santa-config";
import type {
  FestiveSnapshot,
  Greeting,
  QuizResults,
  SantaGift,
} from "@/types/family";

const db = getDb;

/** Bitta aylana (Sattolo): hech kim o'ziga o'zi tushmaydi. */
function ensureSantaPairs(): void {
  const connection = db();
  SANTA_EXCLUDED_IDS.forEach(removeFromSanta);
  const members = listFamilyMembers().filter((m) => !SANTA_EXCLUDED_IDS.includes(m.id));
  const row = connection.prepare("SELECT COUNT(*) AS count FROM santa_pairs").get() as { count: number };
  if (row.count === members.length) {
    return;
  }

  const ids = members.map((m) => m.id);
  const shuffled = [...ids];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }

  connection.exec("BEGIN IMMEDIATE");
  const again = connection.prepare("SELECT COUNT(*) AS count FROM santa_pairs").get() as { count: number };
  if (again.count === members.length) {
    connection.exec("COMMIT");
    return;
  }
  connection.exec("DELETE FROM santa_pairs");
  const insert = connection.prepare("INSERT INTO santa_pairs (giver_id, recipient_id) VALUES (?, ?)");
  ids.forEach((giver, index) => insert.run(giver, shuffled[index]!));
  connection.exec("COMMIT");
}

/** Aylanadan bir kishini chiqaradi: unga sovg‘a beruvchi endi u bergan odamga beradi, qolganlar o‘zgarmaydi. */
function removeFromSanta(memberId: string): void {
  const connection = db();
  const find = () =>
    connection.prepare("SELECT recipient_id FROM santa_pairs WHERE giver_id = ?").get(memberId) as
      | { recipient_id: string }
      | undefined;
  if (!find()) return;

  connection.exec("BEGIN IMMEDIATE");
  const own = find();
  if (own) {
    const giver = connection.prepare("SELECT giver_id FROM santa_pairs WHERE recipient_id = ?").get(memberId) as
      | { giver_id: string }
      | undefined;
    connection.prepare("DELETE FROM santa_pairs WHERE giver_id = ?").run(memberId);
    if (giver && giver.giver_id !== own.recipient_id) {
      connection.prepare("UPDATE santa_pairs SET recipient_id = ? WHERE giver_id = ?").run(own.recipient_id, giver.giver_id);
    }
  }
  connection.exec("COMMIT");
}

export function getSantaRecipientId(giverId: string): string | null {
  ensureSantaPairs();
  const row = db()
    .prepare("SELECT recipient_id FROM santa_pairs WHERE giver_id = ?")
    .get(giverId) as { recipient_id: string } | undefined;
  return row?.recipient_id ?? null;
}

export function saveSantaGift(input: {
  giverId: string;
  title: string;
  imageUrl: string;
  message: string;
  now?: Date;
}): void {
  const now = input.now ?? new Date();
  if (isRevealUnlockedAt(now)) {
    throw new Error("Sovg‘alar ochilgan, endi o‘zgartirib bo‘lmaydi.");
  }
  const title = input.title.trim();
  if (title.length < 2) {
    throw new Error("Sovg‘a nomi kamida 2 ta belgidan iborat bo‘lishi kerak.");
  }
  if (input.imageUrl && !input.imageUrl.startsWith("/api/files/santa/")) {
    throw new Error("Rasm storage’ga yuklanishi shart.");
  }

  db()
    .prepare(
      `INSERT INTO santa_gifts (giver_id, title, image_url, message, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(giver_id) DO UPDATE SET
         title = excluded.title, image_url = excluded.image_url,
         message = excluded.message, updated_at = excluded.updated_at`
    )
    .run(input.giverId, title.slice(0, 120), input.imageUrl, input.message.trim().slice(0, 500), now.toISOString());
}

function getOwnSantaGift(giverId: string): SantaGift | null {
  const row = db()
    .prepare("SELECT title, image_url, message FROM santa_gifts WHERE giver_id = ?")
    .get(giverId) as { title: string; image_url: string; message: string } | undefined;
  return row ? { title: row.title, imageUrl: row.image_url, message: row.message } : null;
}

export function saveGreeting(input: {
  fromId: string;
  toId: string;
  message: string;
  imageUrl: string;
  now?: Date;
}): void {
  const now = input.now ?? new Date();
  if (isRevealUnlockedAt(now)) {
    throw new Error("Tabriklar ochilgan, endi yozib bo‘lmaydi.");
  }
  if (input.fromId === input.toId || !listFamilyMembers().some((m) => m.id === input.toId)) {
    throw new Error("Tabrik uchun boshqa oila a’zosini tanlang.");
  }
  const message = input.message.trim();
  if (message.length < 2) {
    throw new Error("Tabrik matnini yozing.");
  }
  if (input.imageUrl && !input.imageUrl.startsWith("/api/files/greetings/")) {
    throw new Error("Rasm storage’ga yuklanishi shart.");
  }

  db()
    .prepare(
      `INSERT INTO greetings (id, from_id, to_id, message, image_url, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(from_id, to_id) DO UPDATE SET
         message = excluded.message, image_url = excluded.image_url, updated_at = excluded.updated_at`
    )
    .run(randomUUID(), input.fromId, input.toId, message.slice(0, 1000), input.imageUrl, now.toISOString());
}

export function saveQuizVote(input: { voterId: string; answers: string[]; now?: Date }): void {
  const now = input.now ?? new Date();
  if (isRevealUnlockedAt(now)) {
    throw new Error("Ovoz berish yopilgan, natijalarni ko‘ring.");
  }
  const ids = new Set(listFamilyMembers().map((m) => m.id));
  if (input.answers.length !== QUIZ_QUESTION_COUNT || !input.answers.every((a) => ids.has(a))) {
    throw new Error("Barcha savollarga javob bering.");
  }
  const result = db()
    .prepare("INSERT OR IGNORE INTO quiz_votes (voter_id, answers, created_at) VALUES (?, ?, ?)")
    .run(input.voterId, JSON.stringify(input.answers), now.toISOString());
  if (result.changes === 0) {
    throw new Error("Siz allaqachon ovoz bergansiz.");
  }
}

function getQuizVotes(): Array<{ voterId: string; answers: string[] }> {
  const rows = db().prepare("SELECT voter_id, answers FROM quiz_votes").all() as Array<{
    voter_id: string;
    answers: string;
  }>;
  return rows.map((r) => ({ voterId: r.voter_id, answers: JSON.parse(r.answers) as string[] }));
}

/** Ball: javobingiz oilaning ko'pchilik (kamida 2 ovoz) javobiga to'g'ri kelsa. */
export function scoreQuiz(votes: Array<{ voterId: string; answers: string[] }>): QuizResults {
  const scores: Record<string, number> = {};
  for (const vote of votes) scores[vote.voterId] = 0;

  const winners: string[][] = [];
  for (let q = 0; q < QUIZ_QUESTION_COUNT; q += 1) {
    const tally = new Map<string, number>();
    for (const vote of votes) {
      const pick = vote.answers[q]!;
      tally.set(pick, (tally.get(pick) ?? 0) + 1);
    }
    const top = Math.max(0, ...tally.values());
    const best = [...tally].filter(([, count]) => count === top).map(([id]) => id);
    winners.push(best);
    if (top < 2) continue;
    for (const vote of votes) {
      if (best.includes(vote.answers[q]!)) scores[vote.voterId]! += 1;
    }
  }
  return { winners, scores };
}

/** Faqat ko'ruvchiga ruxsat etilgan ma'lumotlarni qaytaradi. */
export function getFestiveSnapshot(viewerId: string | null, now: Date = new Date()): FestiveSnapshot {
  ensureSantaPairs();
  const connection = db();
  const unlocked = isRevealUnlockedAt(now);

  let santa: FestiveSnapshot["santa"] = null;
  const recipientId = viewerId ? getSantaRecipientId(viewerId) : null;
  if (viewerId && recipientId) {
    const wish = connection
      .prepare("SELECT title, note, image_url FROM wishlists WHERE owner_id = ?")
      .get(recipientId) as { title: string; note: string; image_url: string } | undefined;
    santa = {
      recipientId,
      recipientWish: wish ? { title: wish.title, note: wish.note, imageUrl: wish.image_url } : null,
      myGift: getOwnSantaGift(viewerId),
    };
  }

  const greetingRows = connection
    .prepare("SELECT id, from_id, to_id, message, image_url FROM greetings ORDER BY updated_at")
    .all() as Array<{ id: string; from_id: string; to_id: string; message: string; image_url: string }>;
  const greetings: Greeting[] = greetingRows
    .filter((g) => unlocked || g.from_id === viewerId)
    .map((g) => ({ id: g.id, fromId: g.from_id, toId: g.to_id, message: g.message, imageUrl: g.image_url }));

  const votes = getQuizVotes();

  return {
    santa,
    greetings,
    incomingGreetingCount: greetingRows.filter((g) => g.to_id === viewerId).length,
    quiz: {
      myAnswers: votes.find((v) => v.voterId === viewerId)?.answers ?? null,
      votedIds: votes.map((v) => v.voterId),
      results: unlocked ? scoreQuiz(votes) : null,
    },
  };
}

export function canViewPrivateImage(input: {
  bucket: "santa" | "greetings";
  url: string;
  viewerId: string | null;
  now?: Date;
}): boolean {
  if (isRevealUnlockedAt(input.now ?? new Date())) return true;
  if (!input.viewerId) return false;
  if (input.bucket === "santa") {
    return getOwnSantaGift(input.viewerId)?.imageUrl === input.url;
  }
  return Boolean(
    db().prepare("SELECT 1 FROM greetings WHERE from_id = ? AND image_url = ?").get(input.viewerId, input.url)
  );
}
