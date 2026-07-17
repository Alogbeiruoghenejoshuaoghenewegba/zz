import { NextRequest } from "next/server";
import { CommunityService } from "@/lib/services/community.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { reactSchema } from "@/lib/validation/community";
import { ok, handleApiError } from "@/lib/utils/api-response";

const communityService = new CommunityService();

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const body = await request.json();
    const { emoji } = reactSchema.parse(body);

    const result = await communityService.react(user.id, id, emoji);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
