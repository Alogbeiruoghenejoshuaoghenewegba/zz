import { NextRequest } from "next/server";
import { ReflectionService } from "@/lib/services/reflection.service";
import { requireAdmin } from "@/lib/utils/auth-guard";
import { updateReflectionSchema } from "@/lib/validation/reflections";
import { ok, handleApiError } from "@/lib/utils/api-response";

const reflectionService = new ReflectionService();

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    const body = await request.json();
    const input = updateReflectionSchema.parse(body);
    const reflection = await reflectionService.update(id, input);
    return ok(reflection);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await requireAdmin();
    await reflectionService.remove(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
