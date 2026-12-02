import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB cap for inline database/serverless persistence

export async function POST(request: Request) {
  const user = await getSessionUser(request);
  if (!user || !["owner", "manager"].includes(user.role)) {
    return NextResponse.json({ error: "Manager or Owner access required" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, or WebP images are supported." },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be 2 MB or smaller." },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const dataUrl = `data:${file.type};base64,${buf.toString("base64")}`;

    return NextResponse.json({
      url: dataUrl,
      mimeType: file.type,
      bytes: file.size,
    });
  } catch {
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
