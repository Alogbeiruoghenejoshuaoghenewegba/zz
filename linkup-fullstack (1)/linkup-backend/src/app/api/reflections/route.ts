import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ReflectionService } from "@/lib/services/reflection.service";
import { requireAdmin } from "@/lib/utils/auth-guard";
import { createReflectionSchema } from "@/lib/validation/reflections";
import { ok, created, handleApiError } from "@/lib/utils/api-response";

const reflectionService = new ReflectionService();

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const reflections = await reflectionService.listPublished(user?.id);
    return ok(reflections);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const input = createReflectionSchema.parse(body);

    const reflection = await reflectionService.create({ ...input, createdBy: admin.id });
    return created(reflection);
  } catch (error) {
    return handleApiError(error);
  }
}
