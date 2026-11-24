import { NextResponse } from "next/server";
import { deleteMod, getModById, updateMod } from "@/lib/modbase";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const mod = await getModById(id);

  if (!mod) {
    return NextResponse.json({ error: "Mod not found." }, { status: 404 });
  }

  return NextResponse.json({ mod });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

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

  const { title, description, version, downloadUrl } = body as Record<
    string,
    unknown
  >;

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim().length < 2)
  ) {
    return NextResponse.json(
      { error: "Title must be at least 2 characters." },
      { status: 400 }
    );
  }

  if (
    description !== undefined &&
    (typeof description !== "string" || description.trim().length < 5)
  ) {
    return NextResponse.json(
      { error: "Description must be at least 5 characters." },
      { status: 400 }
    );
  }

  if (
    version !== undefined &&
    (typeof version !== "string" || version.trim().length === 0)
  ) {
    return NextResponse.json(
      { error: "Version cannot be empty." },
      { status: 400 }
    );
  }

  if (
    downloadUrl !== undefined &&
    (typeof downloadUrl !== "string" ||
      !/^https?:\/\/.+/.test(downloadUrl.trim()))
  ) {
    return NextResponse.json(
      { error: "Download URL must start with http:// or https://." },
      { status: 400 }
    );
  }

  const updated = await updateMod(id, {
    title,
    description,
    version,
    downloadUrl,
  });

  if (!updated) {
    return NextResponse.json({ error: "Mod not found." }, { status: 404 });
  }

  return NextResponse.json({ mod: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = await deleteMod(id);

  if (!deleted) {
    return NextResponse.json({ error: "Mod not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}