import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/http";
import { createMod, getGameById, getMods, parseId } from "@/lib/modbase";
import { validateCreateModInput } from "@/lib/validate";

export async function GET(request: NextRequest) {
  const gameIdParam = request.nextUrl.searchParams.get("gameId");
  const query = request.nextUrl.searchParams.get("q") ?? undefined;

  let gameId: number | undefined;
  if (gameIdParam !== null && gameIdParam !== "") {
    const parsed = parseId(gameIdParam);
    if (parsed === null) {
      return jsonError(400, "gameId must be a positive whole number");
    }
    gameId = parsed;
  }

  try {
    const mods = await getMods({ gameId, query });
    return Response.json({ mods });
  } catch (err) {
    return serverError(err);
  }
}

export async function POST(request: NextRequest) {
  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateCreateModInput(parsed.body);
  if (!result.ok) {
    return jsonError(422, "Invalid mod submission", result.fields);
  }

  try {
    const mod = await createMod(result.data);
    if (!mod) {
      return jsonError(404, "Target game not found");
    }

    const parentGame = await getGameById(mod.gameId);
    revalidatePath("/");
    revalidatePath("/games");
    if (parentGame) {
      revalidatePath(`/games/${parentGame.slug}`);
    }

    return Response.json(
      { mod },
      {
        status: 201,
        headers: { Location: `/api/mods/${mod.id}` },
      }
    );
  } catch (err) {
    return serverError(err);
  }
}