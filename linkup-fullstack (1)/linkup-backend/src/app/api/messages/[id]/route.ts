import { NextRequest } from "next/server";
import { CommunityService } from "@/lib/services/community.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { db } from "@/lib/db";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { z } from "zod";

const communityService = new CommunityService();

const editSchema = z.object({ content: z.string().min(1).max(2000) });

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const body = await request.json();
    const { content } = editSchema.parse(body);

    const message = await communityService.editMessage(user.id, id, content);
    return ok(message);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const record = await db.user.findUnique({ where: { id: user.id }, select: { role: true } });
    const isAdmin = record?.role !== "USER";

    await communityService.deleteMessage(user.id, id, isAdmin);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
