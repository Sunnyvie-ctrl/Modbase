import type { Metadata } from "next";
import { SubmitModForm } from "@/components/submit-mod-form";
import { getGames } from "@/lib/modbase";

export const metadata: Metadata = {
  title: "Submit a Mod",
  description: "Share a new PC game modification with the ModBase community.",
};

export default async function SubmitModPage() {
  const games = await getGames();

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-3xl font-bold">Submit a Mod</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Add a new modification entry to one of our supported PC games.
      </p>

      <SubmitModForm games={games} />
    </main>
  );
}