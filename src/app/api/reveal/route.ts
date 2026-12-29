import { isOnline } from "@/lib/cloud";
import { NextResponse, connection, type NextRequest } from "next/server";
import { getRevealEntries, openRevealBox } from "@/lib/db";
import {
  buildSafeSnapshotForRequest,
  getAuthenticatedMemberFromRequest,
} from "@/lib/session";
import { getTimeGateStatus, isRevealUnlockedAt } from "@/lib/time-gate";

export async function GET() {
  await connection();
  if (isOnline() && !(await getAuthenticatedMemberFromRequest())) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 401 });
  }
  const now = new Date();
  return NextResponse.json(
    {
      timeGate: getTimeGateStatus(now),
      revealEntries: getRevealEntries(now),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Sovg‘a qutisini ochish uchun avval tizimga kiring." },
      { status: 401 }
    );
  }

  const now = new Date();
  if (!isRevealUnlockedAt(now)) {
    return NextResponse.json(
      {
        error:
          "Reveal vaqti hali kelmadi! Barcha sovg‘alar 2026-yil 31-dekabr kuni bir vaqtda ochiladi.",
      },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as { memberId?: string };
    if (!body.memberId) {
      return NextResponse.json(
        { error: "Oila a’zosi ko‘rsatilmagan." },
        { status: 400 }
      );
    }

    openRevealBox({
      memberId: body.memberId,
      openedById: currentUser.id,
      now,
    });

    const { snapshot } = await buildSafeSnapshotForRequest(now);
    return NextResponse.json({ snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Sovg‘ani ochishda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}
