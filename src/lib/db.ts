import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createHash, timingSafeEqual } from "node:crypto";
import Libsql from "libsql";
import { isOnline } from "@/lib/cloud";
import {
  createSignedSessionCookieValue,
  hashSessionToken,
  parseSignedSessionCookieValue,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { canEditWishlistAt, isRevealUnlockedAt } from "@/lib/time-gate";
import type {
  CircleSettings,
  FamilyMemberPublic,
  FamilyMemberRole,
  FamilyMemoryItem,
  MemberWishlistStatus,
  OwnWishlistItem,
  RevealedGiftPair,
} from "@/types/family";

interface MemberSeedSpec {
  id: string;
  sortOrder: number;
  name: string;
  kinship: string;
  role: FamilyMemberRole;
  avatarColor: string;
  bio: string;
  favoriteNote: string;
}

export const FAMILY_MEMBER_SEEDS: readonly MemberSeedSpec[] = [
  {
    id: "baxodirxon",
    sortOrder: 1,
    name: "Adamla Baxodirxon",
    kinship: "Oila boshlig‘i · Ota",
    role: "member",
    avatarColor: "#D4AF37",
    bio: "Oila davrasi, samimiy suhbatlar va Yangi yil bayramining fayzi.",
    favoriteNote: "Sifatli soatlar, shaxmat va iliq qishki aksessuarlar.",
  },
  {
    id: "kamolaxon",
    sortOrder: 2,
    name: "Oyimla Kamolaxon",
    kinship: "Ona · Xonadon farishtasi",
    role: "member",
    avatarColor: "#1B8A62",
    bio: "Bayram dasturxoni, shinam uy bezaklari va xushbo‘y choylar yaratuvchisi.",
    favoriteNote: "Nafis chinni, xushbo‘y shamlar va gullar.",
  },
  {
    id: "saidaxon",
    sortOrder: 3,
    name: "Buvimla Saidaxon",
    kinship: "Buvi · Duogo‘yimiz",
    role: "member",
    avatarColor: "#E4C15A",
    bio: "Eng shirin xotiralar, mehrli duolar va oilaviy an’analar sohibasi.",
    favoriteNote: "Yumshoq ro‘mollar, iliq sharflar va shirin choy damlamalari.",
  },
  {
    id: "abduraxmon",
    sortOrder: 4,
    name: "Akamla Abduraxmon",
    kinship: "Aka",
    role: "member",
    avatarColor: "#2AA676",
    bio: "Texnologiya, sport va oilaviy sayohatlar tashabbuskori.",
    favoriteNote: "Zamonaviy gadjetlar, qulay kiyimlar va kitoblar.",
  },
  {
    id: "usmonxon",
    sortOrder: 5,
    name: "Usmonxon",
    kinship: "Administrator · O‘g‘il",
    role: "admin",
    avatarColor: "#F4DC95",
    bio: "MY FAMILY platformasi asoschisi va Yangi yil sovg‘alari tashkilotchisi.",
    favoriteNote: "Kutilmagan bayram kayfiyati va oilaviy baxt.",
  },
  {
    id: "xadichaxon",
    sortOrder: 6,
    name: "XADICHAXON",
    kinship: "Singil",
    role: "member",
    avatarColor: "#C5922E",
    bio: "Yorqin g‘oyalar, ijodkorlik va sehrli Yangi yil kayfiyati ilhomchisi.",
    favoriteNote: "Chiroyli aksessuarlar, ijodiy to‘plamlar va shirinliklar.",
  },
];

let dbInstance: DatabaseSync | null = null;
let dbInitialized = false;

function getDbFilePath(): string {
  return process.env.MF_DB_PATH?.trim() || path.join(process.cwd(), "data", "my-family.db");
}

export function resetDbConnectionForTests(): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // Ignore close error in test reset
    }
  }
  dbInstance = null;
  dbInitialized = false;
}

/** Turso sozlangan bo‘lsa bulut bazasi (API bir xil), aks holda kompyuterdagi fayl. */
function openDatabase(): DatabaseSync {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  if (url) {
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
    return new Libsql(url, { authToken } as object) as unknown as DatabaseSync;
  }
  if (process.env.VERCEL) {
    throw new Error("Vercel’da TURSO_DATABASE_URL sozlanmagan.");
  }

  const dbPath = getDbFilePath();
  if (dbPath !== ":memory:") {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  return db;
}

export function getDb(): DatabaseSync {
  if (dbInstance && dbInitialized) {
    return dbInstance;
  }

  const db = openDatabase();
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS circle_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      family_name TEXT NOT NULL,
      celebration_title TEXT NOT NULL,
      invite_code TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS family_members (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL,
      name TEXT NOT NULL,
      kinship TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'member')),
      avatar_url TEXT,
      avatar_color TEXT NOT NULL,
      bio TEXT NOT NULL DEFAULT '',
      favorite_note TEXT NOT NULL DEFAULT '',
      passcode_hash TEXT NOT NULL,
      failed_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL UNIQUE REFERENCES family_members(id) ON DELETE CASCADE,
      title TEXT NOT NULL CHECK (length(trim(title)) >= 2),
      note TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL CHECK (length(trim(image_url)) >= 1),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reveal_states (
      member_id TEXT PRIMARY KEY REFERENCES family_members(id) ON DELETE CASCADE,
      opened_at TEXT NOT NULL,
      opened_by TEXT REFERENCES family_members(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS santa_pairs (
      giver_id TEXT PRIMARY KEY REFERENCES family_members(id) ON DELETE CASCADE,
      recipient_id TEXT NOT NULL UNIQUE REFERENCES family_members(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS santa_gifts (
      giver_id TEXT PRIMARY KEY REFERENCES family_members(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS greetings (
      id TEXT PRIMARY KEY,
      from_id TEXT NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
      to_id TEXT NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
      message TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      UNIQUE (from_id, to_id)
    );
    CREATE TABLE IF NOT EXISTS quiz_votes (
      voter_id TEXT PRIMARY KEY REFERENCES family_members(id) ON DELETE CASCADE,
      answers TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      uploader_id TEXT NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL CHECK (length(trim(image_url)) >= 1),
      caption TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS login_keys (
      id TEXT PRIMARY KEY,
      slot_number INTEGER NOT NULL UNIQUE CHECK (slot_number BETWEEN 1 AND 10),
      assigned_member_id TEXT NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
      key_hash TEXT NOT NULL,
      key_fingerprint TEXT NOT NULL UNIQUE,
      masked_key TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('active', 'revoked')),
      created_by TEXT NOT NULL REFERENCES family_members(id),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      revoked_at TEXT
    );
  `);

  seedInitialData(db);

  dbInstance = db;
  dbInitialized = true;
  return db;
}

function seedInitialData(db: DatabaseSync): void {
  const settingsRow = db
    .prepare("SELECT id FROM circle_settings WHERE id = 1")
    .get();

  if (!settingsRow) {
    db.prepare(
      `INSERT OR IGNORE INTO circle_settings (id, family_name, celebration_title, invite_code)
       VALUES (1, ?, ?, ?)`
    ).run(
      "MY FAMILY",
      "Yangi yil sovg‘alari kechasi — 2026/2027",
      "FAMILY-2027"
    );
  }

  const countRow = db
    .prepare("SELECT COUNT(*) AS count FROM family_members")
    .get() as { count: number };

  if (countRow.count === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(`
      INSERT OR IGNORE INTO family_members (
        id, sort_order, name, kinship, role, avatar_url, avatar_color,
        bio, favorite_note, passcode_hash, failed_attempts, locked_until,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 0, NULL, ?, ?)
    `);

    for (const seed of FAMILY_MEMBER_SEEDS) {
      insert.run(
        seed.id,
        seed.sortOrder,
        seed.name,
        seed.kinship,
        seed.role,
        seed.avatarColor,
        seed.bio,
        seed.favoriteNote,
        "",
        now,
        now
      );
    }
  }
}

interface DbMemberRow {
  id: string;
  sort_order: number;
  name: string;
  kinship: string;
  role: FamilyMemberRole;
  avatar_url: string | null;
  avatar_color: string;
  bio: string;
  favorite_note: string;
  created_at: string;
  updated_at: string;
}

function mapPublicMember(row: DbMemberRow): FamilyMemberPublic {
  return {
    id: row.id,
    sortOrder: row.sort_order,
    name: row.name,
    kinship: row.kinship,
    role: row.role,
    avatarUrl: row.avatar_url,
    avatarColor: row.avatar_color,
    bio: row.bio,
    favoriteNote: row.favorite_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getCircleSettings(): CircleSettings {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT family_name, celebration_title, invite_code FROM circle_settings WHERE id = 1"
    )
    .get() as {
    family_name: string;
    celebration_title: string;
    invite_code: string;
  };

  return {
    familyName: row.family_name,
    celebrationTitle: row.celebration_title,
    inviteCode: row.invite_code,
  };
}

export function listFamilyMembers(): FamilyMemberPublic[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, sort_order, name, kinship, role, avatar_url, avatar_color, bio, favorite_note, created_at, updated_at
       FROM family_members
       ORDER BY sort_order ASC`
    )
    .all() as unknown as DbMemberRow[];

  return rows.map(mapPublicMember);
}

export function getFamilyMemberById(
  memberId: string
): FamilyMemberPublic | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, sort_order, name, kinship, role, avatar_url, avatar_color, bio, favorite_note, created_at, updated_at
       FROM family_members
       WHERE id = ?`
    )
    .get(memberId) as unknown as DbMemberRow | undefined;

  return row ? mapPublicMember(row) : null;
}

const MIN_CODE_LENGTH = 6;

/** Kodlar faqat muhit o‘zgaruvchilarida (MF_PASSCODE_<ID>); 5 xatodan keyin 5 daqiqa blok. */
function checkLoginCode(
  memberId: string,
  code: string,
  now: Date
): { ok: false; status: number; error: string } | null {
  const id = memberId.toUpperCase();
  const expected = (process.env[`MF_PASSCODE_${id}`] ?? process.env[id])?.trim() ?? "";
  if (expected.length < MIN_CODE_LENGTH) {
    return { ok: false, status: 503, error: "Bu a’zo uchun kirish kodi sozlanmagan." };
  }

  const db = getDb();
  const row = db
    .prepare("SELECT failed_attempts, locked_until FROM family_members WHERE id = ?")
    .get(memberId) as { failed_attempts: number; locked_until: string | null };
  if (row.locked_until && Date.parse(row.locked_until) > now.getTime()) {
    return { ok: false, status: 429, error: "Juda ko‘p xato. 5 daqiqadan so‘ng urinib ko‘ring." };
  }

  const digest = (value: string) => createHash("sha256").update(value).digest();
  const valid = timingSafeEqual(digest(code.trim()), digest(expected));
  const attempts = valid ? 0 : row.failed_attempts + 1;
  db.prepare("UPDATE family_members SET failed_attempts = ?, locked_until = ? WHERE id = ?").run(
    attempts >= 5 ? 0 : attempts,
    attempts >= 5 ? new Date(now.getTime() + 5 * 60 * 1000).toISOString() : null,
    memberId
  );

  return valid ? null : { ok: false, status: 401, error: "Maxfiy kod noto‘g‘ri." };
}

/** Shu kompyuterda ismni tanlash kifoya; internetda maxfiy kod ham shart. */
export function signInFamilyMember(input: {
  memberId: string;
  code?: string;
  now?: Date;
}):
  | { ok: true; member: FamilyMemberPublic; cookieValue: string }
  | { ok: false; status: number; error: string } {
  const db = getDb();
  const now = input.now ?? new Date();
  const member = getFamilyMemberById(input.memberId);

  if (!member) {
    return { ok: false, status: 404, error: "Tanlangan oila a’zosi topilmadi." };
  }

  if (isOnline()) {
    const denied = checkLoginCode(member.id, input.code ?? "", now);
    if (denied) return denied;
  }

  const sessionId = randomUUID();
  const rawToken = randomBytes(32).toString("hex");
  const expiresAt = new Date(
    now.getTime() + SESSION_MAX_AGE_SECONDS * 1000
  ).toISOString();

  db.prepare(
    `INSERT INTO sessions (id, member_id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(sessionId, member.id, hashSessionToken(rawToken), expiresAt, now.toISOString());

  return { ok: true, member, cookieValue: createSignedSessionCookieValue(sessionId, rawToken) };
}

export function getMemberFromSignedSession(
  signedCookie: string | undefined,
  now: Date = new Date()
): FamilyMemberPublic | null {
  const parsed = parseSignedSessionCookieValue(signedCookie);
  if (!parsed) {
    return null;
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT m.id, m.sort_order, m.name, m.kinship, m.role, m.avatar_url, m.avatar_color,
              m.bio, m.favorite_note, m.created_at, m.updated_at, s.expires_at
       FROM sessions s
       JOIN family_members m ON m.id = s.member_id
       WHERE s.id = ? AND s.token_hash = ?`
    )
    .get(parsed.sessionId, hashSessionToken(parsed.rawToken)) as unknown as
    | (DbMemberRow & { expires_at: string })
    | undefined;

  if (!row) {
    return null;
  }

  if (Date.parse(row.expires_at) <= now.getTime()) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(parsed.sessionId);
    return null;
  }

  return mapPublicMember(row);
}

export function revokeSignedSession(signedCookie: string | undefined): void {
  const parsed = parseSignedSessionCookieValue(signedCookie);
  if (!parsed) {
    return;
  }
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE id = ?").run(parsed.sessionId);
}

export function updateMemberProfile(input: {
  memberId: string;
  bio: string;
  favoriteNote: string;
  avatarUrl?: string | null;
}): FamilyMemberPublic {
  const db = getDb();
  const now = new Date().toISOString();
  const existing = getFamilyMemberById(input.memberId);
  if (!existing) {
    throw new Error("Oila a’zosi topilmadi.");
  }

  const nextAvatarUrl =
    input.avatarUrl !== undefined ? input.avatarUrl : existing.avatarUrl;

  db.prepare(
    `UPDATE family_members
     SET bio = ?, favorite_note = ?, avatar_url = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    input.bio.trim().slice(0, 400),
    input.favoriteNote.trim().slice(0, 300),
    nextAvatarUrl,
    now,
    input.memberId
  );

  return getFamilyMemberById(input.memberId)!;
}

/**
 * STRICT DATABASE ACCESS CONTROL:
 * - Never selects `title`, `note`, or `image_url`.
 * - Safe for everyone including Usmonxon admin before Dec 31, 2026.
 */
export function getWishlistSubmissionStatuses(): MemberWishlistStatus[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT m.id AS member_id, w.created_at AS submitted_at, w.updated_at AS updated_at
       FROM family_members m
       LEFT JOIN wishlists w ON w.owner_id = m.id
       ORDER BY m.sort_order ASC`
    )
    .all() as Array<{
    member_id: string;
    submitted_at: string | null;
    updated_at: string | null;
  }>;

  return rows.map((row) => ({
    memberId: row.member_id,
    hasSubmitted: row.submitted_at !== null,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
  }));
}

/**
 * STRICT DATABASE ACCESS CONTROL:
 * - Only returns the authenticated member's OWN wishlist item.
 * - Never returns another member's wishlist item.
 */
export function getOwnWishlist(memberId: string): OwnWishlistItem | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, owner_id, title, note, image_url, created_at, updated_at
       FROM wishlists
       WHERE owner_id = ?`
    )
    .get(memberId) as
    | {
        id: string;
        owner_id: string;
        title: string;
        note: string;
        image_url: string;
        created_at: string;
        updated_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    note: row.note,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * STRICT WISHLIST RULES:
 * - 1 gift per family member (`owner_id UNIQUE`)
 * - Mandatory title + mandatory uploaded imageUrl
 * - Editable ONLY until 30 Dec 2026 23:59:59+05:00
 * - Owner-only mutation
 */
export function upsertOwnWishlist(input: {
  ownerId: string;
  title: string;
  note: string;
  imageUrl: string;
  now?: Date;
}): OwnWishlistItem {
  const now = input.now ?? new Date();
  if (!canEditWishlistAt(now)) {
    throw new Error(
      "Wishlist tahrirlash muddati (2026-yil 30-dekabr) tugagan. Endi o‘zgartirish bloklangan."
    );
  }

  const title = input.title.trim();
  const imageUrl = input.imageUrl.trim();

  if (title.length < 2) {
    throw new Error("Sovg‘a nomi kamida 2 ta belgidan iborat bo‘lishi kerak.");
  }

  if (!imageUrl || !imageUrl.startsWith("/api/files/wishlist/")) {
    throw new Error(
      "Sovg‘a rasmi majburiy! Avval rasmni storage’ga yuklang."
    );
  }

  const db = getDb();
  const nowIso = now.toISOString();
  const existing = getOwnWishlist(input.ownerId);

  if (existing) {
    db.prepare(
      `UPDATE wishlists
       SET title = ?, note = ?, image_url = ?, updated_at = ?
       WHERE owner_id = ?`
    ).run(title, input.note.trim().slice(0, 500), imageUrl, nowIso, input.ownerId);
  } else {
    db.prepare(
      `INSERT INTO wishlists (id, owner_id, title, note, image_url, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      randomUUID(),
      input.ownerId,
      title,
      input.note.trim().slice(0, 500),
      imageUrl,
      nowIso,
      nowIso
    );
  }

  return getOwnWishlist(input.ownerId)!;
}

export function deleteOwnWishlist(
  ownerId: string,
  now: Date = new Date()
): void {
  if (!canEditWishlistAt(now)) {
    throw new Error(
      "2026-yil 30-dekabrdan keyin wishlistni o‘chirish yoki tahrirlash mumkin emas."
    );
  }
  const db = getDb();
  db.prepare("DELETE FROM wishlists WHERE owner_id = ?").run(ownerId);
}

/**
 * STRICT REVEAL TIME-GATE ENFORCEMENT:
 * - Before 2026-12-31T00:00:00+05:00: ZERO wishlist titles/images AND ZERO admin gifts returned!
 * - From 2026-12-31T00:00:00+05:00 onward: simultaneously unlocks side-by-side wish + Usmonxon's gift for all 6 members.
 */
export function getRevealEntries(now: Date = new Date()): RevealedGiftPair[] {
  const db = getDb();
  const unlocked = isRevealUnlockedAt(now);

  return listFamilyMembers().map((member) => {
    const wish = getOwnWishlist(member.id);
    const gift = db
      .prepare(
        `SELECT g.giver_id, g.title, g.image_url, g.message
         FROM santa_pairs p JOIN santa_gifts g ON g.giver_id = p.giver_id
         WHERE p.recipient_id = ?`
      )
      .get(member.id) as
      | { giver_id: string; title: string; image_url: string; message: string }
      | undefined;
    const opened = db
      .prepare("SELECT opened_at FROM reveal_states WHERE member_id = ?")
      .get(member.id) as { opened_at: string } | undefined;

    return {
      member,
      hasWishlist: wish !== null,
      hasSantaGift: gift !== undefined,
      isOpened: unlocked && opened !== undefined,
      openedAt: unlocked ? (opened?.opened_at ?? null) : null,
      wishlist:
        unlocked && wish
          ? { title: wish.title, note: wish.note, imageUrl: wish.imageUrl }
          : null,
      santaGift:
        unlocked && gift
          ? {
              giverId: gift.giver_id,
              title: gift.title,
              imageUrl: gift.image_url,
              message: gift.message,
            }
          : null,
    };
  });
}

export function openRevealBox(input: {
  memberId: string;
  openedById: string;
  now?: Date;
}): void {
  const now = input.now ?? new Date();
  if (!isRevealUnlockedAt(now)) {
    throw new Error(
      "Reveal hali ochilmagan! Sovg‘alar 2026-yil 31-dekabr kuni bir vaqtda ochiladi."
    );
  }

  const member = getFamilyMemberById(input.memberId);
  if (!member) {
    throw new Error("Oila a’zosi topilmadi.");
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO reveal_states (member_id, opened_at, opened_by)
     VALUES (?, ?, ?)
     ON CONFLICT(member_id) DO NOTHING`
  ).run(input.memberId, now.toISOString(), input.openedById);
}

export function listMemories(): FamilyMemoryItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT mem.id, mem.uploader_id, mem.image_url, mem.caption, mem.created_at,
              m.name AS uploader_name, m.avatar_url AS uploader_avatar_url, m.avatar_color AS uploader_avatar_color
       FROM memories mem
       JOIN family_members m ON m.id = mem.uploader_id
       ORDER BY mem.created_at DESC`
    )
    .all() as Array<{
    id: string;
    uploader_id: string;
    image_url: string;
    caption: string;
    created_at: string;
    uploader_name: string;
    uploader_avatar_url: string | null;
    uploader_avatar_color: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    uploaderId: row.uploader_id,
    uploaderName: row.uploader_name,
    uploaderAvatarUrl: row.uploader_avatar_url,
    uploaderAvatarColor: row.uploader_avatar_color,
    imageUrl: row.image_url,
    caption: row.caption,
    createdAt: row.created_at,
  }));
}

export function addMemory(input: {
  uploaderId: string;
  imageUrl: string;
  caption: string;
}): FamilyMemoryItem {
  if (!input.imageUrl.startsWith("/api/files/memories/")) {
    throw new Error("Xotira uchun rasm storage’ga yuklanishi shart.");
  }

  const uploader = getFamilyMemberById(input.uploaderId);
  if (!uploader) {
    throw new Error("Oila a’zosi topilmadi.");
  }

  const db = getDb();
  const id = randomUUID();
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO memories (id, uploader_id, image_url, caption, created_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.uploaderId, input.imageUrl, input.caption.trim().slice(0, 300), nowIso);

  return {
    id,
    uploaderId: uploader.id,
    uploaderName: uploader.name,
    uploaderAvatarUrl: uploader.avatarUrl,
    uploaderAvatarColor: uploader.avatarColor,
    imageUrl: input.imageUrl,
    caption: input.caption.trim().slice(0, 300),
    createdAt: nowIso,
  };
}

export function deleteMemory(input: {
  memoryId: string;
  requester: FamilyMemberPublic;
}): void {
  const db = getDb();
  const row = db
    .prepare("SELECT uploader_id FROM memories WHERE id = ?")
    .get(input.memoryId) as { uploader_id: string } | undefined;

  if (!row) {
    throw new Error("Xotira rasmi topilmadi.");
  }

  if (row.uploader_id !== input.requester.id && input.requester.role !== "admin") {
    throw new Error("Faqat o‘zingiz yuklagan xotira rasmini o‘chira olasiz.");
  }

  db.prepare("DELETE FROM memories WHERE id = ?").run(input.memoryId);
}
