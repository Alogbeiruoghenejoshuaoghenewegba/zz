import { CommunityService } from "@/lib/services/community.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const communityService = new CommunityService();

export async function GET() {
  try {
    const user = await requireUser();
    const rooms = await communityService.listRooms(user.id);
    return ok(rooms);
  } catch (error) {
    return handleApiError(error);
  }
}
