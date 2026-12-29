import type { TimeGateStatus } from "@/types/family";

/**
 * Uzbekistan Standard Time (UTC+5) exact date gates:
 * - Wishlist items may be created/edited through 30 December 2026 23:59:59.999+05:00.
 * - After 30 December 2026 (from 31 December 2026 00:00:00+05:00), editing locks automatically.
 * - Reveal unlocks simultaneously for all family members on 31 December 2026 00:00:00+05:00.
 */
export const WISHLIST_EDIT_DEADLINE_ISO = "2026-12-30T23:59:59.999+05:00";
export const REVEAL_UNLOCK_AT_ISO = "2026-12-31T00:00:00.000+05:00";

export const WISHLIST_EDIT_DEADLINE_MS = Date.parse(WISHLIST_EDIT_DEADLINE_ISO);
export const REVEAL_UNLOCK_AT_MS = Date.parse(REVEAL_UNLOCK_AT_ISO);

export function canEditWishlistAt(now: Date = new Date()): boolean {
  return now.getTime() <= WISHLIST_EDIT_DEADLINE_MS;
}

export function isRevealUnlockedAt(now: Date = new Date()): boolean {
  return now.getTime() >= REVEAL_UNLOCK_AT_MS;
}

export function getTimeGateStatus(now: Date = new Date()): TimeGateStatus {
  return {
    serverNowIso: now.toISOString(),
    wishlistEditDeadlineIso: WISHLIST_EDIT_DEADLINE_ISO,
    revealUnlockAtIso: REVEAL_UNLOCK_AT_ISO,
    canEditWishlist: canEditWishlistAt(now),
    isRevealUnlocked: isRevealUnlockedAt(now),
  };
}
