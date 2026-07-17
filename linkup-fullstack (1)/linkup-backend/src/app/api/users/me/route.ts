import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/utils/auth-guard";
import { updateProfileSchema } from "@/lib/validation/profile";
import { ok, handleApiError } from "@/lib/utils/api-response";

export async function GET() {
  try {
    const user = await requireUser();
    const record = await db.user.findUnique({
      where: { id: user.id },
      include: { profile: true },
    });
    return ok(record);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const input = updateProfileSchema.parse(body);

    const profile = await db.profile.update({
      where: { userId: user.id },
      data: input,
    });
    return ok(profile);
  } catch (error) {
    return handleApiError(error);
  }
}
