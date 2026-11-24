import { NextResponse } from "next/server";
import { createMod, getGameById, getMods } from "@/lib/modbase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const gameIdParam = searchParams.get("gameId");
  const query = searchParams.get("q") ?? undefined;

  let gameId: number | undefined;
  if (gameIdParam !== null && gameIdParam !== "") {
    gameId = Number(gameIdParam);
    if (!Number.isInteger(gameId) || gameId <= 0) {
      return NextResponse.json(
        { error: "gameId must be a positive integer." },
        { status: 400 }
      );
    }
  }

  const mods = await getMods({ gameId, query });
  return NextResponse.json({ mods });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 }
    );
  }

  const { title, description, version, downloadUrl, gameId } = body as Record<
    string,
    unknown
  >;

  if (typeof title !== "string" || title.trim().length < 2) {
    return NextResponse.json(
      { error: "Title is required and must be at least 2 characters." },
      { status: 400 }
    );
  }

  if (typeof description !== "string" || description.trim().length < 5) {
    return NextResponse.json(
      { error: "Description is required and must be at least 5 characters." },
      { status: 400 }
    );
  }

  if (typeof version !== "string" || version.trim().length === 0) {
    return NextResponse.json(
      { error: "Version is required." },
      { status: 400 }
    );
  }

  if (
    typeof downloadUrl !== "string" ||
    !/^https?:\/\/.+/.test(downloadUrl.trim())
  ) {
    return NextResponse.json(
      { error: "Download URL must start with http:// or https://." },
      { status: 400 }
    );
  }

  const numericGameId = Number(gameId);
  if (!Number.isInteger(numericGameId) || numericGameId <= 0) {
    return NextResponse.json(
      { error: "A valid target game must be selected." },
      { status: 400 }
    );
  }

  const parentGame = await getGameById(numericGameId);
  if (!parentGame) {
    return NextResponse.json(
      { error: `Game with id ${numericGameId} does not exist.` },
      { status: 404 }
    );
  }

  const mod = await createMod({
    title,
    description,
    version,
    downloadUrl,
    gameId: numericGameId,
  });

  return NextResponse.json({ mod }, { status: 201 });
}