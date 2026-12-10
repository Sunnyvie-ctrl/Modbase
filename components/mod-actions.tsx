"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Mod } from "@/lib/modbase";

export function ModActions({
  mod,
  gameSlug,
}: {
  mod: Mod;
  gameSlug?: string;
}) {
  const router = useRouter();
  const [downloads, setDownloads] = useState(mod.downloads);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [version, setVersion] = useState(mod.version);
  const [downloadUrl, setDownloadUrl] = useState(mod.downloadUrl);
  const [description, setDescription] = useState(mod.description);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setIsDownloading(true);
    setError(null);
    try {
      const response = await fetch(`/api/mods/${mod.id}/download`, {
        method: "POST",
      });
      const data: { downloads?: number; error?: string } =
        await response.json();
      if (!response.ok || data.downloads === undefined) {
        throw new Error(data.error ?? "Failed to record download.");
      }
      setDownloads(data.downloads);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error recording download."
      );
    } finally {
      setIsDownloading(false);
    }
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/mods/${mod.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version, downloadUrl, description }),
      });

      const data: { mod?: Mod; error?: string } = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Failed to update mod.");
      }

      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error updating mod."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(`/api/mods/${mod.id}`, {
        method: "DELETE",
      });

      if (response.status === 204) {
        router.push(gameSlug ? `/games/${gameSlug}` : "/games");
        router.refresh();
        return;
      }

      const data: { error?: string } = await response.json();
      throw new Error(data.error ?? "Failed to delete mod.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unexpected error deleting mod."
      );
      setIsDeleting(false);
    }
  }

  return (
    <section className="mt-6 rounded border p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Manage Mod</h2>
          <p className="text-xs text-zinc-500">
            Tracked downloads: {downloads}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isDownloading || isSaving || isDeleting}
            className="rounded border px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
          >
            {isDownloading ? "Recording..." : "Download Mod"}
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setIsEditing((prev) => !prev);
            }}
            disabled={isSaving || isDeleting}
            className="rounded border px-3 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
          >
            {isEditing ? "Cancel Edit" : "Edit Details"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSaving || isDeleting}
            className="rounded border border-red-500 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950"
          >
            {isDeleting ? "Deleting..." : "Delete Mod"}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded border border-red-500 p-3 text-sm text-red-600 dark:text-red-400"
        >
          {error}
        </div>
      )}

      {isEditing && (
        <form onSubmit={handleUpdate} className="mt-4 space-y-4 border-t pt-4">
          <div>
            <label htmlFor="edit-version" className="block text-sm font-medium">
              Version
            </label>
            <input
              id="edit-version"
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              disabled={isSaving}
              required
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="edit-downloadUrl"
              className="block text-sm font-medium"
            >
              Download URL
            </label>
            <input
              id="edit-downloadUrl"
              type="url"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              disabled={isSaving}
              required
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="edit-description"
              className="block text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="edit-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSaving}
              required
              className="mt-1 w-full rounded border px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded border px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-900"
          >
            {isSaving ? "Saving changes..." : "Save Changes"}
          </button>
        </form>
      )}
    </section>
  );
}