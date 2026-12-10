import "dotenv/config";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function readSeed<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(`data/${file}`, "utf8"));
}

type SeedGame = {
  id: number;
  name: string;
  slug: string;
  developer: string;
  coverImageUrl: string;
};

type SeedMod = {
  id: number;
  title: string;
  description: string;
  version: string;
  downloadUrl: string;
  gameId: number;
};

async function main() {
  const games = await readSeed<SeedGame[]>("games.json");
  const mods = await readSeed<SeedMod[]>("mods.json");

  await prisma.$executeRaw`TRUNCATE TABLE "Mod", "Game" RESTART IDENTITY`;

  await prisma.game.createMany({ data: games });
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Game"', 'id'), (SELECT MAX(id) FROM "Game"))`;

  await prisma.mod.createMany({ data: mods });
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Mod"', 'id'), (SELECT MAX(id) FROM "Mod"))`;

  console.log(`Seeded ${games.length} games, ${mods.length} mods`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());