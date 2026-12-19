import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { put } from "@vercel/blob";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { uploadSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 4 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

function hasValidSignature(buffer: Buffer, mime: string) {
  if (mime === "image/png") return buffer.subarray(0, 4).toString("hex") === "89504e47";
  if (mime === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === "image/webp") {
    return buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP";
  }
  if (mime === "image/avif") return buffer.subarray(4, 8).toString() === "ftyp";
  return false;
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid form" }, { status: 400 });

  const parsedSlug = uploadSchema.safeParse({ slug: form.get("slug") });
  if (!parsedSlug.success) return NextResponse.json({ error: "Invalid slug" }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Файл не найден" }, { status: 400 });
  if (!ALLOWED[file.type]) {
    return NextResponse.json({ error: "Поддерживаются PNG, JPG, WebP и AVIF" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "Максимальный размер файла — 4 МБ" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidSignature(buffer, file.type)) {
    return NextResponse.json({ error: "Файл не является изображением" }, { status: 400 });
  }

  const extension = ALLOWED[file.type];
  const filename = `${parsedSlug.data.slug}-${randomUUID()}.${extension}`;

  // Vercel has a read-only filesystem — use Blob storage when configured.
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    const blob = await put(filename, new Blob([buffer], { type: file.type }), {
      access: "public",
      contentType: file.type,
      token: blobToken,
    });
    return NextResponse.json({ url: blob.url }, { status: 201 });
  }

  const directory = join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, filename), buffer, { flag: "wx" });

  return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
}
