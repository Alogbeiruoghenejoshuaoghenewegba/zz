import { NextRequest } from "next/server";
import { GameService } from "@/lib/services/game.service";
import { requireUser } from "@/lib/utils/auth-guard";
import { recordProgressSchema } from "@/lib/validation/games";
import { ok, handleApiError } from "@/lib/utils/api-response";
import { rateLimit } from "@/lib/utils/rate-limit";

const gameService = new GameService();

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const user = await requireUser();
    await rateLimit({ key: `game-progress:${user.id}`, limit: 20, windowMs: 60 * 1000 });

    const body = await request.json();
    const input = recordProgressSchema.parse(body);

    const progress = await gameService.recordProgress(user.id, slug, input.points, input.data);
    return ok(progress);
  } catch (error) {
    return handleApiError(error);
  }
}
