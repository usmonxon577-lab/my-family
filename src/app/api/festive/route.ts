import { NextResponse, type NextRequest } from "next/server";
import { saveGreeting, saveQuizVote, saveSantaGift } from "@/lib/festive";
import {
  buildSafeSnapshotForRequest,
  getAuthenticatedMemberFromRequest,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  const user = await getAuthenticatedMemberFromRequest();
  if (!user) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      title?: string;
      message?: string;
      imageUrl?: string;
      toId?: string;
      answers?: string[];
    };
    const now = new Date();
    const message = String(body.message ?? "");
    const imageUrl = String(body.imageUrl ?? "");

    if (body.action === "santa") {
      saveSantaGift({ giverId: user.id, title: String(body.title ?? ""), message, imageUrl, now });
    } else if (body.action === "greeting") {
      saveGreeting({ fromId: user.id, toId: String(body.toId ?? ""), message, imageUrl, now });
    } else if (body.action === "quiz") {
      saveQuizVote({ voterId: user.id, answers: Array.isArray(body.answers) ? body.answers : [], now });
    } else {
      throw new Error("Noma’lum amal.");
    }

    const { snapshot } = await buildSafeSnapshotForRequest(now);
    return NextResponse.json({ snapshot });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Saqlashda xatolik yuz berdi." },
      { status: 400 }
    );
  }
}

