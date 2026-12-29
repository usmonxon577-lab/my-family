import { NextResponse, connection } from "next/server";
import { getWishlistSubmissionStatuses, listFamilyMembers } from "@/lib/db";
import { getTimeGateStatus } from "@/lib/time-gate";

export async function GET() {
  await connection();
  const members = listFamilyMembers();
  const statuses = getWishlistSubmissionStatuses();
  const timeGate = getTimeGateStatus();

  return NextResponse.json(
    {
      status: "ok",
      service: "MY FAMILY",
      defaultLocale: "uz",
      memberCount: members.length,
      submittedWishlists: statuses.filter((s) => s.hasSubmitted).length,
      timeGate,
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
