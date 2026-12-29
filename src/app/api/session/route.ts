import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  buildSafeSnapshotForRequest,
  EFFECTS_COOKIE,
  LOCALE_COOKIE,
  parseLocale,
} from "@/lib/session";

export async function GET() {
  const { locale, effectsEnabled, snapshot } =
    await buildSafeSnapshotForRequest();

  return NextResponse.json(
    { locale, effectsEnabled, snapshot },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      locale?: string;
      effectsEnabled?: boolean;
    };

    const cookieStore = await cookies();

    if (body.locale !== undefined) {
      cookieStore.set(LOCALE_COOKIE, parseLocale(body.locale), {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }

    if (typeof body.effectsEnabled === "boolean") {
      cookieStore.set(EFFECTS_COOKIE, body.effectsEnabled ? "1" : "0", {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }

    const { snapshot } = await buildSafeSnapshotForRequest();
    return NextResponse.json({ snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Sozlamalarni saqlab bo‘lmadi.",
      },
      { status: 400 }
    );
  }
}
