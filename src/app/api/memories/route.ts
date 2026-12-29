import { isOnline } from "@/lib/cloud";
import { NextResponse, connection, type NextRequest } from "next/server";
import { addMemory, deleteMemory, listMemories } from "@/lib/db";
import {
  buildSafeSnapshotForRequest,
  getAuthenticatedMemberFromRequest,
} from "@/lib/session";

export async function GET() {
  await connection();
  if (isOnline() && !(await getAuthenticatedMemberFromRequest())) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 401 });
  }
  return NextResponse.json(
    { memories: listMemories() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Xotira rasmi yuklash uchun avval tizimga kiring." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      imageUrl?: string;
      caption?: string;
    };

    const memory = addMemory({
      uploaderId: currentUser.id,
      imageUrl: body.imageUrl ?? "",
      caption: body.caption ?? "",
    });

    const { snapshot } = await buildSafeSnapshotForRequest();
    return NextResponse.json({ memory, snapshot }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Xotira rasmini saqlashda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json({ error: "Tizimga kiring." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") ?? "";
    if (!id) {
      return NextResponse.json(
        { error: "Xotira ID ko‘rsatilmagan." },
        { status: 400 }
      );
    }

    deleteMemory({ memoryId: id, requester: currentUser });
    const { snapshot } = await buildSafeSnapshotForRequest();
    return NextResponse.json({ snapshot });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Xotira rasmini o‘chirishda xatolik yuz berdi.",
      },
      { status: 403 }
    );
  }
}
