import { isOnline } from "@/lib/cloud";
import { NextResponse, connection, type NextRequest } from "next/server";
import { getOwnWishlist } from "@/lib/db";
import { canViewPrivateImage, getSantaRecipientId } from "@/lib/festive";
import { getAuthenticatedMemberFromRequest } from "@/lib/session";
import { readStoredImage } from "@/lib/storage";
import { isRevealUnlockedAt } from "@/lib/time-gate";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ bucket: string; filename: string }> }
) {
  await connection();
  const { bucket, filename } = await context.params;
  const now = new Date();
  const revealUnlocked = isRevealUnlockedAt(now);

  if (isOnline() && !(await getAuthenticatedMemberFromRequest())) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 403 });
  }

  // Strict privacy guard at file-serving level before Dec 31, 2026:
  // Even Usmonxon admin cannot fetch another member's wishlist image before Dec 31.
  if (bucket === "wishlist" && !revealUnlocked) {
    const currentUser = await getAuthenticatedMemberFromRequest();
    if (!currentUser) {
      return NextResponse.json(
        { error: "Wishlist rasmi 31-dekabrgacha yashirin." },
        { status: 403 }
      );
    }

    const expectedUrl = `/api/files/wishlist/${filename}`;
    // O'zingizniki yoki Secret Santa sifatida sizga tushgan odamniki
    const recipientId = getSantaRecipientId(currentUser.id);
    const allowed = [currentUser.id, recipientId].some(
      (id) => id !== null && getOwnWishlist(id)?.imageUrl === expectedUrl
    );
    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "Boshqa oila a’zosining wishlist rasmini 31-dekabrgacha ko‘rish taqiqlangan.",
        },
        { status: 403 }
      );
    }
  }

  if (bucket === "santa" || bucket === "greetings") {
    const currentUser = await getAuthenticatedMemberFromRequest();
    const allowed = canViewPrivateImage({
      bucket,
      url: `/api/files/${bucket}/${filename}`,
      viewerId: currentUser?.id ?? null,
      now,
    });
    if (!allowed) {
      return NextResponse.json(
        { error: "Bu rasm 31-dekabrgacha yashirin." },
        { status: 403 }
      );
    }
  }

  const stored = await readStoredImage(bucket, filename);
  if (!stored) {
    return NextResponse.json({ error: "Fayl topilmadi." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(stored.buffer), {
    status: 200,
    headers: {
      "Content-Type": stored.contentType,
      "Cache-Control":
        bucket === "wishlist" || bucket === "santa" || bucket === "greetings"
          ? "private, no-store"
          : "private, max-age=31536000, immutable",
    },
  });
}
