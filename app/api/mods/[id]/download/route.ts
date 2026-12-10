import type { NextRequest } from "next/server";
import { jsonError, serverError } from "@/lib/http";
import { incrementModDownloads, parseId } from "@/lib/modbase";

export async function POST(
  _request: NextRequest,
  ctx: RouteContext<"/api/mods/[id]/download">
) {
  const id = parseId((await ctx.params).id);
  if (id === null) {
    return jsonError(400, "The id must be a positive whole number");
  }

  try {
    const mod = await incrementModDownloads(id);
    if (!mod) return jsonError(404, "Mod not found");
    return Response.json({ downloads: mod.downloads });
  } catch (err) {
    return serverError(err);
  }
}