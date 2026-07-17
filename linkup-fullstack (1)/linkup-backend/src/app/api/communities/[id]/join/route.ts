import { NextRequest } from "next/server";
import { CommunityService } from "@/lib/services/community.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const communityService = new CommunityService();

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    await communityService.join(user.id, id);
    return ok({ joined: true });
  } catch (error) {
    return handleApiError(error);
  }
}
