import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { jsonError, readJson, serverError } from "@/lib/http";
import {
  deleteMod,
  getGameById,
  getModById,
  parseId,
  updateMod,
} from "@/lib/modbase";
import { validateUpdateModInput } from "@/lib/validate";

type Context = RouteContext<"/api/mods/[id]">;

export async function GET(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  try {
    const mod = await getModById(id);
    if (!mod) return jsonError(404, "Mod not found");
    return Response.json({ mod });
  } catch (err) {
    return serverError(err);
  }
}

export async function PATCH(request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  const parsed = await readJson(request);
  if (!parsed.ok) return parsed.response;

  const result = validateUpdateModInput(parsed.body);
  if (!result.ok) {
    return jsonError(422, "Invalid mod update", result.fields);
  }

  try {
    const mod = await updateMod(id, result.data);
    if (!mod) return jsonError(404, "Mod not found");

    const parentGame = await getGameById(mod.gameId);
    revalidatePath("/");
    if (parentGame) {
      revalidatePath(`/games/${parentGame.slug}`);
    }

    return Response.json({ mod });
  } catch (err) {
    return serverError(err);
  }
}

export async function DELETE(_request: NextRequest, ctx: Context) {
  const id = parseId((await ctx.params).id);
  if (id === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  try {
    const existing = await getModById(id);
    if (!existing) return jsonError(404, "Mod not found");

    const deleted = await deleteMod(id);
    if (!deleted) return jsonError(404, "Mod not found");

    const parentGame = await getGameById(existing.gameId);
    revalidatePath("/");
    revalidatePath("/games");
    if (parentGame) {
      revalidatePath(`/games/${parentGame.slug}`);
    }

    return new Response(null, { status: 204 });
  } catch (err) {
    return serverError(err);
  }
}