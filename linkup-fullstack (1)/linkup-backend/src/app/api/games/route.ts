import { GameService } from "@/lib/services/game.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { ok, handleApiError } from "@/lib/utils/api-response";

const gameService = new GameService();

export async function GET() {
  try {
    const user = await requireUser();
    const [games, badges] = await Promise.all([
      gameService.list(user.id),
      gameService.myBadges(user.id),
    ]);
    return ok({ games, badges });
  } catch (error) {
    return handleApiError(error);
  }
}
