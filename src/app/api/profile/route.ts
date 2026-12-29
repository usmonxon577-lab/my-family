import { NextResponse, type NextRequest } from "next/server";
import { updateMemberProfile } from "@/lib/db";
import {
  buildSafeSnapshotForRequest,
  getAuthenticatedMemberFromRequest,
} from "@/lib/session";

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Profilingizni tahrirlash uchun avval tizimga kiring." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      action: "update_profile";
      bio?: string;
      favoriteNote?: string;
      avatarUrl?: string | null;
    };

    if (body.action === "update_profile") {
      if (
        typeof body.avatarUrl === "string" &&
        body.avatarUrl.length > 0 &&
        !body.avatarUrl.startsWith("/api/files/avatars/")
      ) {
        return NextResponse.json(
          { error: "Profil rasmi faqat storage orqali yuklanishi kerak." },
          { status: 400 }
        );
      }

      updateMemberProfile({
        memberId: currentUser.id,
        bio: body.bio ?? "",
        favoriteNote: body.favoriteNote ?? "",
        avatarUrl: body.avatarUrl,
      });
    } else {
      return NextResponse.json(
        { error: "Noto‘g‘ri profil amali." },
        { status: 400 }
      );
    }

    const { snapshot } = await buildSafeSnapshotForRequest();
    return NextResponse.json({ snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Profilni saqlashda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}
