export const SUPPORTED_LOCALES = ["uz", "ru", "en"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "uz";

export type FamilyMemberRole = "admin" | "member";

export interface FamilyMemberPublic {
  id: string;
  sortOrder: number;
  name: string;
  kinship: string;
  role: FamilyMemberRole;
  avatarUrl: string | null;
  avatarColor: string;
  bio: string;
  favoriteNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemberWishlistStatus {
  memberId: string;
  hasSubmitted: boolean;
  submittedAt: string | null;
  updatedAt: string | null;
}

export interface OwnWishlistItem {
  id: string;
  ownerId: string;
  title: string;
  note: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface SantaGift {
  title: string;
  imageUrl: string;
  message: string;
}

export interface Greeting {
  id: string;
  fromId: string;
  toId: string;
  message: string;
  imageUrl: string;
}

export interface QuizResults {
  winners: string[][];
  scores: Record<string, number>;
}

export interface FestiveSnapshot {
  santa: {
    recipientId: string;
    recipientWish: { title: string; note: string; imageUrl: string } | null;
    myGift: SantaGift | null;
  } | null;
  greetings: Greeting[];
  incomingGreetingCount: number;
  quiz: {
    myAnswers: string[] | null;
    votedIds: string[];
    results: QuizResults | null;
  };
}

export interface RevealedGiftPair {
  member: FamilyMemberPublic;
  hasWishlist: boolean;
  hasSantaGift: boolean;
  isOpened: boolean;
  openedAt: string | null;
  wishlist: {
    title: string;
    note: string;
    imageUrl: string;
  } | null;
  santaGift: (SantaGift & { giverId: string }) | null;
}

export interface FamilyMemoryItem {
  id: string;
  uploaderId: string;
  uploaderName: string;
  uploaderAvatarUrl: string | null;
  uploaderAvatarColor: string;
  imageUrl: string;
  caption: string;
  createdAt: string;
}

export interface TimeGateStatus {
  serverNowIso: string;
  wishlistEditDeadlineIso: string;
  revealUnlockAtIso: string;
  canEditWishlist: boolean;
  isRevealUnlocked: boolean;
}

export interface CircleSettings {
  familyName: string;
  celebrationTitle: string;
  inviteCode: string;
}

export type AuthLoginMode = "passcode" | "key";
export type LoginKeyStatus = "active" | "revoked";

export interface LoginKeyAdminRecord {
  id: string;
  slotNumber: number;
  assignedMemberId: string;
  maskedKey: string;
  status: LoginKeyStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  revokedAt: string | null;
}

export interface SafeSessionSnapshot {
  currentUser: FamilyMemberPublic | null;
  settings: CircleSettings;
  timeGate: TimeGateStatus;
  members: FamilyMemberPublic[];
  wishlistStatuses: MemberWishlistStatus[];
  ownWishlist: OwnWishlistItem | null;
  revealEntries: RevealedGiftPair[];
  memories: FamilyMemoryItem[];
  festive: FestiveSnapshot;
  codesRequired: boolean;
}
