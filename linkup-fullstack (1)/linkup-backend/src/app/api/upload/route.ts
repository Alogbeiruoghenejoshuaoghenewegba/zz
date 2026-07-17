import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/utils/auth-guard";
import { db } from "@/lib/db";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { AppError } from "@/lib/utils/errors";
import { rateLimit } from "@/lib/utils/rate-limit";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024; // 5MB

type Purpose = "avatar" | "event-banner" | "community-image" | "chat-image" | "journal-attachment";
const PURPOSES: Purpose[] = ["avatar", "event-banner", "community-image", "chat-image", "journal-attachment"];

/**
 * Expects multipart/form-data with fields:
 *   file: File
 *   purpose: one of PURPOSES
 *
 * Requires a Supabase Storage bucket named "linkup-uploads" to exist —
 * see supabase/storage-setup.sql for the bucket + policy setup.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    await rateLimit({ key: `upload:${user.id}`, limit: 20, windowMs: 60 * 1000 });

    const formData = await request.formData();
    const file = formData.get("file");
    const purpose = formData.get("purpose") as Purpose | null;

    if (!(file instanceof File)) throw new AppError("No file provided.", 400, "NO_FILE");
    if (!purpose || !PURPOSES.includes(purpose)) {
      throw new AppError("Invalid or missing 'purpose'.", 400, "INVALID_PURPOSE");
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new AppError("Only JPEG, PNG, WebP, or GIF images are allowed.", 400, "INVALID_FILE_TYPE");
    }
    if (file.size > MAX_BYTES) {
      throw new AppError("File must be smaller than 5MB.", 400, "FILE_TOO_LARGE");
    }

    const supabase = await createSupabaseServerClient();
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${purpose}/${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("linkup-uploads")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      throw new AppError(`Upload failed: ${uploadError.message}`, 500, "UPLOAD_FAILED");
    }

    const { data: publicUrlData } = supabase.storage.from("linkup-uploads").getPublicUrl(path);
    const publicUrl = publicUrlData.publicUrl;

    // If this was an avatar, update the profile immediately — one less
    // round trip for the most common upload case.
    if (purpose === "avatar") {
      await db.profile.update({ where: { userId: user.id }, data: { avatarUrl: publicUrl } });
    }

    return ok({ url: publicUrl, path, purpose });
  } catch (error) {
    return handleApiError(error);
  }
}
