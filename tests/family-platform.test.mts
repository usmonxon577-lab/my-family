import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { MESSAGES } from "@/i18n/messages";
import {
  addMemory,
  deleteMemory,
  deleteOwnWishlist,
  getDb,
  getMemberFromSignedSession,
  getOwnWishlist,
  getRevealEntries,
  getWishlistSubmissionStatuses,
  listFamilyMembers,
  listMemories,
  openRevealBox,
  resetDbConnectionForTests,
  revokeSignedSession,
  signInFamilyMember,
  upsertOwnWishlist,
} from "@/lib/db";
import {
  canViewPrivateImage,
  getFestiveSnapshot,
  getSantaRecipientId,
  saveGreeting,
  saveQuizVote,
  saveSantaGift,
} from "@/lib/festive";
import { readStoredImage, saveUploadedImage } from "@/lib/storage";
import { canEditWishlistAt, isRevealUnlockedAt } from "@/lib/time-gate";

function flattenObjectKeys(obj: unknown, prefix = ""): string[] {
  if (Array.isArray(obj)) {
    return obj.flatMap((entry, index) =>
      flattenObjectKeys(entry, `${prefix}[${index}]`)
    );
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj as Record<string, unknown>)
      .flatMap(([key, value]) =>
        flattenObjectKeys(value, prefix ? `${prefix}.${key}` : key)
      )
      .sort();
  }
  assert.equal(typeof obj, "string", `Expected string at ${prefix}`);
  assert.ok(
    (obj as string).trim().length > 0,
    `Expected non-empty translation at ${prefix}`
  );
  return [prefix];
}

test("translation catalogs match across uz, ru, en with Uzbek default", () => {
  const uzKeys = flattenObjectKeys(MESSAGES.uz);
  const ruKeys = flattenObjectKeys(MESSAGES.ru);
  const enKeys = flattenObjectKeys(MESSAGES.en);

  assert.deepEqual(ruKeys, uzKeys);
  assert.deepEqual(enKeys, uzKeys);
});

test("time-gate rules enforce Dec 30 edit deadline and Dec 31 simultaneous reveal", () => {
  const beforeDec30End = new Date("2026-12-30T23:59:59+05:00");
  const atDec31Midnight = new Date("2026-12-31T00:00:00+05:00");

  assert.equal(canEditWishlistAt(beforeDec30End), true);
  assert.equal(isRevealUnlockedAt(beforeDec30End), false);

  assert.equal(canEditWishlistAt(atDec31Midnight), false);
  assert.equal(isRevealUnlockedAt(atDec31Midnight), true);
});

test("database seeds exact 6 family members, signs in by name, enforces 1-gift wishlist privacy, Secret Santa, and Dec 31 reveal", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "my-family-test-"));
  const dbPath = path.join(tempDir, "test.db");
  const prevDbPath = process.env.MF_DB_PATH;
  process.env.MF_DB_PATH = dbPath;
  resetDbConnectionForTests();

  try {
    const members = listFamilyMembers();
    assert.deepEqual(
      members.map((m) => m.name),
      [
        "Adamla Baxodirxon",
        "Oyimla Kamolaxon",
        "Buvimla Saidaxon",
        "Akamla Abduraxmon",
        "Usmonxon",
        "XADICHAXON",
      ]
    );

    const admins = members.filter((m) => m.role === "admin");
    assert.equal(admins.length, 1);
    assert.equal(admins[0]?.id, "usmonxon");

    // No codes: a known name signs in, an unknown one does not
    assert.equal(signInFamilyMember({ memberId: "begona" }).ok, false);

    const baxLogin = signInFamilyMember({ memberId: "baxodirxon" });
    assert.equal(baxLogin.ok, true);
    if (!baxLogin.ok) return;

    const usmonLogin = signInFamilyMember({ memberId: "usmonxon" });
    assert.equal(usmonLogin.ok, true);
    if (!usmonLogin.ok) return;

    // Tampered session rejected
    assert.equal(getMemberFromSignedSession(`${baxLogin.cookieValue}x`), null);
    assert.equal(
      getMemberFromSignedSession(baxLogin.cookieValue)?.id,
      "baxodirxon"
    );

    // Dec 14: Adamla Baxodirxon submits 1 gift (requires storage URL + title)
    const dec14 = new Date("2026-12-14T18:00:00+05:00");
    assert.throws(() =>
      upsertOwnWishlist({
        ownerId: "baxodirxon",
        title: "Soat",
        note: "",
        imageUrl: "",
        now: dec14,
      })
    );

    const savedWish = upsertOwnWishlist({
      ownerId: "baxodirxon",
      title: "Klassik qo‘l soati",
      note: "Kumushrang korpus",
      imageUrl: "/api/files/wishlist/sample-watch.png",
      now: dec14,
    });
    assert.equal(savedWish.title, "Klassik qo‘l soati");

    // Updating replaces the same single gift (never creates a 2nd item)
    const updatedWish = upsertOwnWishlist({
      ownerId: "baxodirxon",
      title: "Shveytsariya soati",
      note: "Qora tasmali",
      imageUrl: "/api/files/wishlist/sample-watch.png",
      now: dec14,
    });
    assert.equal(updatedWish.id, savedWish.id);
    assert.equal(updatedWish.title, "Shveytsariya soati");

    // Usmonxon cannot view Baxodirxon's wishlist before Dec 31
    assert.equal(getOwnWishlist("usmonxon"), null);
    const statuses = getWishlistSubmissionStatuses();
    const baxStatus = statuses.find((s) => s.memberId === "baxodirxon");
    assert.equal(baxStatus?.hasSubmitted, true);
    assert.equal("title" in (baxStatus ?? {}), false);
    assert.equal("imageUrl" in (baxStatus ?? {}), false);

    // Reveal before Dec 31 returns ZERO gift details
    const lockedReveal = getRevealEntries(dec14);
    assert.equal(lockedReveal.length, 6);
    for (const item of lockedReveal) {
      assert.equal(item.wishlist, null);
      assert.equal(item.santaGift, null);
      assert.equal(item.isOpened, false);
    }

    // Secret Santa: a permutation with nobody drawing themselves, stable across calls
    const ids = listFamilyMembers().map((m) => m.id).filter((id) => id !== "saidaxon");
    assert.equal(getSantaRecipientId("saidaxon"), null);
    assert.equal(getFestiveSnapshot("saidaxon", dec14).santa, null);
    const recipients = ids.map((id) => getSantaRecipientId(id)!);
    assert.deepEqual([...recipients].sort(), [...ids].sort());
    ids.forEach((id, i) => assert.notEqual(recipients[i], id));
    assert.deepEqual(ids.map((id) => getSantaRecipientId(id)), recipients);

    const santaOfBax = ids[recipients.indexOf("baxodirxon")]!;
    saveSantaGift({
      giverId: santaOfBax,
      title: "Tissot Classic Soat",
      imageUrl: "/api/files/santa/tissot.png",
      message: "Muborak!",
      now: dec14,
    });

    // Only the giver sees the gift and its photo; only the Santa sees the wish
    const url = "/api/files/santa/tissot.png";
    assert.equal(canViewPrivateImage({ bucket: "santa", url, viewerId: santaOfBax, now: dec14 }), true);
    assert.equal(canViewPrivateImage({ bucket: "santa", url, viewerId: "baxodirxon", now: dec14 }), false);
    assert.equal(canViewPrivateImage({ bucket: "santa", url, viewerId: null, now: dec14 }), false);
    assert.equal(getFestiveSnapshot(santaOfBax, dec14).santa?.recipientWish?.title, "Shveytsariya soati");
    assert.equal(getFestiveSnapshot(null, dec14).santa, null);

    // Greetings stay sealed until reveal
    saveGreeting({ fromId: "usmonxon", toId: "baxodirxon", message: "Bayram muborak", imageUrl: "", now: dec14 });
    assert.equal(getFestiveSnapshot("baxodirxon", dec14).greetings.length, 0);
    assert.equal(getFestiveSnapshot("baxodirxon", dec14).incomingGreetingCount, 1);
    assert.equal(getFestiveSnapshot("usmonxon", dec14).greetings.length, 1);
    assert.throws(() => saveGreeting({ fromId: "usmonxon", toId: "usmonxon", message: "O'zimga", imageUrl: "", now: dec14 }));

    // Quiz: one vote each, results hidden until reveal
    const answers = Array.from({ length: 8 }, () => "usmonxon");
    saveQuizVote({ voterId: "usmonxon", answers, now: dec14 });
    saveQuizVote({ voterId: "baxodirxon", answers, now: dec14 });
    assert.throws(() => saveQuizVote({ voterId: "usmonxon", answers, now: dec14 }));
    assert.equal(getFestiveSnapshot("usmonxon", dec14).quiz.results, null);
    assert.equal(
      getFestiveSnapshot(null, new Date("2026-12-31T00:00:00+05:00")).quiz.results?.scores.usmonxon,
      8
    );

    // After Dec 30: editing/deleting wishlists is locked automatically
    const dec31 = new Date("2026-12-31T00:00:00+05:00");
    assert.throws(() =>
      upsertOwnWishlist({
        ownerId: "baxodirxon",
        title: "Late Edit",
        note: "",
        imageUrl: "/api/files/wishlist/sample-watch.png",
        now: dec31,
      })
    );
    assert.throws(() => deleteOwnWishlist("baxodirxon", dec31));

    // Before Dec 31: cannot open reveal box
    assert.throws(() =>
      openRevealBox({
        memberId: "baxodirxon",
        openedById: "baxodirxon",
        now: dec14,
      })
    );

    // At Dec 31: Reveal unlocks simultaneously showing BOTH wishlist & Usmonxon's gift side-by-side
    const unlockedReveal = getRevealEntries(dec31);
    const baxReveal = unlockedReveal.find((r) => r.member.id === "baxodirxon");
    assert.equal(baxReveal?.wishlist?.title, "Shveytsariya soati");
    assert.equal(baxReveal?.santaGift?.title, "Tissot Classic Soat");
    assert.equal(baxReveal?.isOpened, false);

    openRevealBox({
      memberId: "baxodirxon",
      openedById: "usmonxon",
      now: dec31,
    });
    const afterOpen = getRevealEntries(dec31).find(
      (r) => r.member.id === "baxodirxon"
    );
    assert.equal(afterOpen?.isOpened, true);

    // Memories add & permission check
    const mem = addMemory({
      uploaderId: "baxodirxon",
      imageUrl: "/api/files/memories/tree.jpg",
      caption: "Archa yonida",
    });
    assert.equal(listMemories().length, 1);
    deleteMemory({ memoryId: mem.id, requester: usmonLogin.member });
    assert.equal(listMemories().length, 0);

    revokeSignedSession(usmonLogin.cookieValue);
    assert.equal(getMemberFromSignedSession(usmonLogin.cookieValue), null);
  } finally {
    resetDbConnectionForTests();
    if (prevDbPath === undefined) {
      delete process.env.MF_DB_PATH;
    } else {
      process.env.MF_DB_PATH = prevDbPath;
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("storage saves and validates image files safely while blocking path traversal", async () => {
  const pngHeader = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const validFile = new File([pngHeader], "gift.png", { type: "image/png" });
  const saved = await saveUploadedImage({
    bucket: "memories",
    file: validFile,
  });

  assert.ok(saved.url.startsWith("/api/files/memories/"));
  const readBack = await readStoredImage("memories", saved.filename);
  assert.ok(readBack);
  assert.equal(readBack.contentType, "image/png");

  // Reject path traversal
  assert.equal(await readStoredImage("memories", "../secret.txt"), null);

  // Reject invalid MIME type
  const badFile = new File(["<script>alert(1)</script>"], "evil.html", {
    type: "text/html",
  });
  await assert.rejects(() =>
    saveUploadedImage({ bucket: "memories", file: badFile })
  );

  // Clean up created test upload
  fs.rmSync(
    path.join(process.cwd(), "storage", "uploads", "memories", saved.filename),
    { force: true }
  );
});

test("removing someone from Santa changes only one person's draw", () => {
  process.env.MF_DB_PATH = ":memory:";
  resetDbConnectionForTests();
  try {
    const db = getDb();
    const ids = listFamilyMembers().map((m) => m.id);
    getSantaRecipientId("usmonxon"); // creates tables and pairs
    db.exec("DELETE FROM santa_pairs");
    const insert = db.prepare("INSERT INTO santa_pairs (giver_id, recipient_id) VALUES (?, ?)");
    ids.forEach((id, i) => insert.run(id, ids[(i + 1) % ids.length]!)); // old six-person circle

    const after = ids.map((id) => getSantaRecipientId(id));
    assert.deepEqual(after, ["kamolaxon", "abduraxmon", null, "usmonxon", "xadichaxon", "baxodirxon"]);
  } finally {
    resetDbConnectionForTests();
    delete process.env.MF_DB_PATH;
  }
});

test("online mode requires a configured code", () => {
  process.env.MF_DB_PATH = ":memory:";
  process.env.MF_REQUIRE_CODES = "1";
  process.env.MF_PASSCODE_USMONXON = "test-code-123";
  resetDbConnectionForTests();
  try {
    assert.equal(signInFamilyMember({ memberId: "usmonxon" }).ok, false);
    assert.equal(signInFamilyMember({ memberId: "usmonxon", code: "wrong-code" }).ok, false);
    assert.equal(signInFamilyMember({ memberId: "usmonxon", code: "test-code-123" }).ok, true);
    // no code configured: nobody gets in
    assert.equal(signInFamilyMember({ memberId: "saidaxon", code: "" }).ok, false);
  } finally {
    resetDbConnectionForTests();
    delete process.env.MF_DB_PATH;
    delete process.env.MF_REQUIRE_CODES;
    delete process.env.MF_PASSCODE_USMONXON;
  }
});
