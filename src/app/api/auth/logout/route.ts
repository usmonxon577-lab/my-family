import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth";
import { revokeSignedSession } from "@/lib/db";
import { buildSafeSnapshotForRequest } from "@/lib/session";

export async function POST() {
  const cookieStore = await cookies();
  const signed = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  revokeSignedSession(signed);

  cookieStore.delete(SESSION_COOKIE_NAME);

  const { snapshot } = await buildSafeSnapshotForRequest();
  return NextResponse.json({ snapshot });
}
