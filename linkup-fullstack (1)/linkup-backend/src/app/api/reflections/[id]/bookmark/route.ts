import { NextRequest } from "next/server";
import { ReflectionService } from "@/lib/services/reflection.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const reflectionService = new ReflectionService();

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const result = await reflectionService.toggleSave(user.id, id);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
