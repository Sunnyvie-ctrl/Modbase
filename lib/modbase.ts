import initialGames from "@/data/games.json";
import initialMods from "@/data/mods.json";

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

const globalStore = globalThis as typeof globalThis & {
  __modbaseGames?: Game[];
  __modbaseMods?: Mod[];
};

function getGamesStore(): Game[] {
  if (!globalStore.__modbaseGames) {
    globalStore.__modbaseGames = [...initialGames];
  }
  return globalStore.__modbaseGames;
}

function getModsStore(): Mod[] {
  if (!globalStore.__modbaseMods) {
    globalStore.__modbaseMods = [...initialMods];
  }
  return globalStore.__modbaseMods;
}

// Simulates network/database latency so loading states are visible
async function simulateLatency() {
  await new Promise((resolve) => setTimeout(resolve, 400));
}

export async function getGames(): Promise<Game[]> {
  await simulateLatency();
  return getGamesStore();
}

export async function getGameBySlug(slug: string): Promise<Game | undefined> {
  const all = await getGames();
  return all.find((game) => game.slug === slug);
}

export async function getGameById(id: number): Promise<Game | undefined> {
  const all = await getGames();
  return all.find((game) => game.id === id);
}

export async function getMods(filters?: {
  gameId?: number;
  query?: string;
}): Promise<Mod[]> {
  await simulateLatency();
  let result = getModsStore();

  if (filters?.gameId !== undefined) {
    result = result.filter((mod) => mod.gameId === filters.gameId);
  }

  if (filters?.query) {
    const q = filters.query.trim().toLowerCase();
    if (q.length > 0) {
      result = result.filter(
        (mod) =>
          mod.title.toLowerCase().includes(q) ||
          mod.description.toLowerCase().includes(q)
      );
    }
  }

  return result;
}

export async function getModsByGameId(gameId: number): Promise<Mod[]> {
  return getMods({ gameId });
}

export async function getModById(id: string): Promise<Mod | undefined> {
  await simulateLatency();
  return getModsStore().find((mod) => String(mod.id) === id);
}

export async function createMod(input: CreateModInput): Promise<Mod> {
  await simulateLatency();
  const store = getModsStore();
  const nextId =
    store.length > 0 ? Math.max(...store.map((mod) => mod.id)) + 1 : 1;

  const newMod: Mod = {
    id: nextId,
    title: input.title.trim(),
    description: input.description.trim(),
    version: input.version.trim(),
    downloadUrl: input.downloadUrl.trim(),
    gameId: input.gameId,
  };

  store.unshift(newMod);
  return newMod;
}

export async function updateMod(
  id: string,
  input: UpdateModInput
): Promise<Mod | null> {
  await simulateLatency();
  const store = getModsStore();
  const index = store.findIndex((mod) => String(mod.id) === id);
  if (index === -1) return null;

  const current = store[index];
  const updated: Mod = {
    ...current,
    title: input.title !== undefined ? input.title.trim() : current.title,
    description:
      input.description !== undefined
        ? input.description.trim()
        : current.description,
    version:
      input.version !== undefined ? input.version.trim() : current.version,
    downloadUrl:
      input.downloadUrl !== undefined
        ? input.downloadUrl.trim()
        : current.downloadUrl,
  };

  store[index] = updated;
  return updated;
}

export async function deleteMod(id: string): Promise<boolean> {
  await simulateLatency();
  const store = getModsStore();
  const index = store.findIndex((mod) => String(mod.id) === id);
  if (index === -1) return false;

  store.splice(index, 1);
  return true;
}