import { cookies } from "next/headers";
import { connection } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";
import {
  getCircleSettings,
  getMemberFromSignedSession,
  getOwnWishlist,
  getRevealEntries,
  getWishlistSubmissionStatuses,
  listFamilyMembers,
  listMemories,
} from "@/lib/db";
import { getFestiveSnapshot } from "@/lib/festive";
import { getTimeGateStatus } from "@/lib/time-gate";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
  type SafeSessionSnapshot,
} from "@/types/family";

export const LOCALE_COOKIE = "mf_locale";
export const EFFECTS_COOKIE = "mf_festive_effects";

export function parseLocale(value: unknown): Locale {
  if (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  ) {
    return value as Locale;
  }
  return DEFAULT_LOCALE;
}

export async function getAuthenticatedMemberFromRequest() {
  const cookieStore = await cookies();
  const signed = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getMemberFromSignedSession(signed);
}

export async function buildSafeSnapshotForRequest(
  nowOverride?: Date
): Promise<{
  locale: Locale;
  effectsEnabled: boolean;
  snapshot: SafeSessionSnapshot;
}> {
  await connection();
  const cookieStore = await cookies();
  const now = nowOverride ?? new Date();
  const locale = parseLocale(cookieStore.get(LOCALE_COOKIE)?.value);
  const effectsEnabled = cookieStore.get(EFFECTS_COOKIE)?.value !== "0";
  const signed = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const currentUser = getMemberFromSignedSession(signed, now);

  const snapshot: SafeSessionSnapshot = {
    currentUser,
    settings: getCircleSettings(),
    timeGate: getTimeGateStatus(now),
    members: listFamilyMembers(),
    wishlistStatuses: getWishlistSubmissionStatuses(),
    ownWishlist: currentUser ? getOwnWishlist(currentUser.id) : null,
    revealEntries: getRevealEntries(now),
    memories: listMemories(),
    festive: getFestiveSnapshot(currentUser?.id ?? null, now),
  };

  return {
    locale,
    effectsEnabled,
    snapshot,
  };
}
