import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from "@/lib/auth";
import { signInFamilyMember } from "@/lib/db";
import { buildSafeSnapshotForRequest } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      memberId?: string;
      code?: string;
    };

    if (!body.memberId) {
      return NextResponse.json(
        { error: "Ismingizni tanlang." },
        { status: 400 }
      );
    }

    const result = signInFamilyMember({
      memberId: body.memberId,
      code: String(body.code ?? ""),
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, result.cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
      secure: isHttps,
    });

    const { snapshot } = await buildSafeSnapshotForRequest();
    return NextResponse.json({ member: result.member, snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Tizimga kirishda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}
