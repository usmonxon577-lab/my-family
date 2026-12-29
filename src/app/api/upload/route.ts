import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedMemberFromRequest } from "@/lib/session";
import { isValidUploadBucket, saveUploadedImage } from "@/lib/storage";
import { canEditWishlistAt } from "@/lib/time-gate";

export async function POST(request: NextRequest) {
  const currentUser = await getAuthenticatedMemberFromRequest();
  if (!currentUser) {
    return NextResponse.json(
      { error: "Rasm yuklash uchun avval tizimga kiring." },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const bucketRaw = formData.get("bucket");
    const file = formData.get("file");

    if (typeof bucketRaw !== "string" || !isValidUploadBucket(bucketRaw)) {
      return NextResponse.json(
        { error: "Noto‘g‘ri yuklash bo‘limi." },
        { status: 400 }
      );
    }

    if (bucketRaw === "wishlist" && !canEditWishlistAt()) {
      return NextResponse.json(
        {
          error:
            "2026-yil 30-dekabrdan keyin wishlist rasmini yuklash yoki tahrirlash bloklangan.",
        },
        { status: 403 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Yuklash uchun rasm faylini tanlang." },
        { status: 400 }
      );
    }

    const saved = await saveUploadedImage({ bucket: bucketRaw, file });
    return NextResponse.json(saved, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Rasmni saqlashda xatolik yuz berdi.",
      },
      { status: 400 }
    );
  }
}
