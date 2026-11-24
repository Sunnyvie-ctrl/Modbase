"use client";

import Link from "next/link";
import { useState } from "react";
import type { Mod } from "@/lib/modbase";

export function GameModBrowser({
  gameId,
  initialMods,
}: {
  gameId: number;
  initialMods: Mod[];
}) {
  const [mods, setMods] = useState<Mod[]>(initialMods);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchFilteredMods(nextQuery: string) {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ gameId: String(gameId) });
      if (nextQuery.trim()) {
        params.set("q", nextQuery.trim());
      }

      const response = await fetch(`/api/mods?${params.toString()}`);
      const data: { mods?: Mod[]; error?: string } = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to load mods.");
      }

      setMods(data.mods ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error loading mods."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void fetchFilteredMods(query);
  }

  function handleReset() {
    setQuery("");
    void fetchFilteredMods("");
  }

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">
          Community Mods ({mods.length})
        </h2>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <label htmlFor="mod-search" className="sr-only">
            Filter mods
          </label>
          <input
            id="mod-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title or description..."
            className="rounded border px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="rounded border px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
          >
            {isLoading ? "Searching..." : "Search"}
          </button>
          {query && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isLoading}
              className="rounded border px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-900"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {isLoading && (
        <p role="status" className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          Loading matching mods from API...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between rounded border border-red-500 p-4 text-sm text-red-600 dark:text-red-400"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchFilteredMods(query)}
            className="rounded border border-red-500 px-3 py-1 text-xs font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && mods.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          No mods matched your filter.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {mods.map((mod) => (
            <li key={mod.id} className="rounded border p-4">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-semibold">
                  <Link href={`/mods/${mod.id}`} className="hover:underline">
                    {mod.title}
                  </Link>
                </h3>
                <span className="rounded border px-2 py-0.5 text-xs">
                  v{mod.version}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {mod.description}
              </p>
              <Link
                href={`/mods/${mod.id}`}
                className="mt-3 inline-block text-sm underline"
              >
                View mod details
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}