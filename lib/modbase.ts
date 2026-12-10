import "server-only";
import { cache } from "react";
import { Prisma, type Mod as ModRow } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export type Game = {
  id: number;
  name: string;
  slug: string;
  developer: string;
  coverImageUrl: string;
};

export type Mod = {
  id: number;
  title: string;
  description: string;
  version: string;
  downloadUrl: string;
  downloads: number;
  createdAt: string;
  gameId: number;
};

export type CreateModInput = {
  title: string;
  description: string;
  version: string;
  downloadUrl: string;
  gameId: number;
};

export type UpdateModInput = {
  title?: string;
  description?: string;
  version?: string;
  downloadUrl?: string;
};

const LATENCY_MS = Number(process.env.DEMO_LATENCY_MS ?? 0);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toMod(row: ModRow): Mod {
  return { ...row, createdAt: row.createdAt.toISOString() };
}

function hasCode(err: unknown, code: "P2025" | "P2003"): boolean {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError && err.code === code
  );
}

export function parseId(value: string): number | null {
  return /^[1-9]\d*$/.test(value) ? Number(value) : null;
}

export async function getGames(): Promise<Game[]> {
  await wait(LATENCY_MS);
  return prisma.game.findMany({ orderBy: { id: "asc" } });
}

export const getGameBySlug = cache(
  async (slug: string): Promise<Game | undefined> => {
    await wait(LATENCY_MS);
    return (await prisma.game.findUnique({ where: { slug } })) ?? undefined;
  }
);

export const getGameById = cache(
  async (id: number): Promise<Game | undefined> => {
    await wait(LATENCY_MS);
    return (await prisma.game.findUnique({ where: { id } })) ?? undefined;
  }
);

export async function getMods(filters?: {
  gameId?: number;
  query?: string;
}): Promise<Mod[]> {
  await wait(LATENCY_MS);
  const q = filters?.query?.trim();

  const rows = await prisma.mod.findMany({
    where: {
      ...(filters?.gameId !== undefined ? { gameId: filters.gameId } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { id: "desc" },
  });

  return rows.map(toMod);
}

export async function getModsByGameId(gameId: number): Promise<Mod[]> {
  return getMods({ gameId });
}

export const getModById = cache(
  async (id: number): Promise<Mod | undefined> => {
    await wait(LATENCY_MS);
    const row = await prisma.mod.findUnique({ where: { id } });
    return row ? toMod(row) : undefined;
  }
);

export async function createMod(
  input: CreateModInput
): Promise<Mod | undefined> {
  try {
    const row = await prisma.mod.create({ data: input });
    return toMod(row);
  } catch (err) {
    if (hasCode(err, "P2003")) return undefined;
    throw err;
  }
}

export async function updateMod(
  id: number,
  input: UpdateModInput
): Promise<Mod | undefined> {
  try {
    const row = await prisma.mod.update({ where: { id }, data: input });
    return toMod(row);
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

export async function incrementModDownloads(
  id: number
): Promise<Mod | undefined> {
  try {
    const row = await prisma.mod.update({
      where: { id },
      data: { downloads: { increment: 1 } },
    });
    return toMod(row);
  } catch (err) {
    if (hasCode(err, "P2025")) return undefined;
    throw err;
  }
}

export async function deleteMod(id: number): Promise<boolean> {
  try {
    await prisma.mod.delete({ where: { id } });
    return true;
  } catch (err) {
    if (hasCode(err, "P2025")) return false;
    throw err;
  }
}