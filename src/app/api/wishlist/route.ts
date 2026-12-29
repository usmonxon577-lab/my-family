import { isOnline } from "@/lib/cloud";
import { NextResponse, type NextRequest } from "next/server";
import {
  deleteOwnWishlist,
  getOwnWishlist,
  getWishlistSubmissionStatuses,
  upsertOwnWishlist,
} from "@/lib/db";
import {
  buildSafeSnapshotForRequest,
  getAuthenticatedMemberFromRequest,
} from "@/lib/session";
import { canEditWishlistAt, getTimeGateStatus } from "@/lib/time-gate";

export async function GET() {
  if (isOnline() && !(await getAuthenticatedMemberFromRequest())) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 401 });
  }
  const currentUser = await getAuthenticatedMemberFromRequest();
  const timeGate = getTimeGateStatus();

  return NextResponse.json(
    {
      statuses: getWishlistSubmissionStatuses(),
      ownWishlist: currentUser ? getOwnWishlist(currentUser.id) : null,
      timeGate,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Wishlist yaratish yoki tahrirlash uchun tizimga kiring." },
      { status: 401 }
    );
  }

  const now = new Date();
  if (!canEditWishlistAt(now)) {
    return NextResponse.json(
      {
        error:
          "Wishlistni 2026-yil 30-dekabrdan keyin tahrirlash avtomatik bloklangan.",
      },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      note?: string;
      imageUrl?: string;
    };

    const wish = upsertOwnWishlist({
      ownerId: currentUser.id,
      title: body.title ?? "",
      note: body.note ?? "",
      imageUrl: body.imageUrl ?? "",
      now,
    });

    const { snapshot } = await buildSafeSnapshotForRequest(now);
    return NextResponse.json({ wish, snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Wishlistni saqlashda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Tizimga kiring." },
      { status: 401 }
    );
  }

  const now = new Date();
  if (!canEditWishlistAt(now)) {
    return NextResponse.json(
      {
        error:
          "2026-yil 30-dekabrdan keyin wishlistni o‘chirish bloklangan.",
      },
      { status: 403 }
    );
  }

  deleteOwnWishlist(currentUser.id, now);
  const { snapshot } = await buildSafeSnapshotForRequest(now);
  return NextResponse.json({ snapshot });
}
