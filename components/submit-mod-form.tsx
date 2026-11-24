"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Game, Mod } from "@/lib/modbase";

export function SubmitModForm({ games }: { games: Game[] }) {
  const router = useRouter();
  const [gameId, setGameId] = useState<string>(
    games[0] ? String(games[0].id) : ""
  );
  const [title, setTitle] = useState("");
  const [version, setVersion] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/mods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: Number(gameId),
          title,
          version,
          downloadUrl,
          description,
        }),
      });

      const data: { mod?: Mod; error?: string } = await response.json();

      if (!response.ok || !data.mod) {
        throw new Error(data.error ?? "Failed to submit mod.");
      }

      router.push(`/mods/${data.mod.id}`);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error submitting mod."
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded border p-6">
      {error && (
        <div
          role="alert"
          className="rounded border border-red-500 p-3 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="game" className="block text-sm font-medium">
          Target Game
        </label>
        <select
          id="game"
          value={gameId}
          onChange={(e) => setGameId(e.target.value)}
          disabled={isSubmitting}
          required
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        >
          {games.map((game) => (
            <option key={game.id} value={game.id}>
              {game.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium">
          Mod Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isSubmitting}
          required
          placeholder="e.g. Enhanced Lighting Overhaul"
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="version" className="block text-sm font-medium">
          Version
        </label>
        <input
          id="version"
          type="text"
          value={version}
          onChange={(e) => setVersion(e.target.value)}
          disabled={isSubmitting}
          required
          placeholder="e.g. 1.0.0"
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="downloadUrl" className="block text-sm font-medium">
          Download URL
        </label>
        <input
          id="downloadUrl"
          type="url"
          value={downloadUrl}
          onChange={(e) => setDownloadUrl(e.target.value)}
          disabled={isSubmitting}
          required
          placeholder="https://example.com/my-mod"
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">
          Description
        </label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSubmitting}
          required
          placeholder="Describe what this modification changes or adds..."
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded border px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
      >
        {isSubmitting ? "Submitting mod..." : "Publish Mod"}
      </button>
    </form>
  );
}