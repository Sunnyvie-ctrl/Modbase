import type { CreateModInput, UpdateModInput } from "@/lib/modbase";

export type FieldErrors = Record<string, string>;
export type Validation<T> =
  | { ok: true; data: T }
  | { ok: false; fields: FieldErrors };

function asObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function validateCreateModInput(
  body: unknown
): Validation<CreateModInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};

  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 2 || title.length > 80) {
    fields.title = "Between 2 and 80 characters";
  }

  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  if (description.length < 5 || description.length > 1000) {
    fields.description = "Between 5 and 1000 characters";
  }

  const version = typeof input.version === "string" ? input.version.trim() : "";
  if (version.length === 0 || version.length > 30) {
    fields.version = "Required (up to 30 characters)";
  }

  const downloadUrl =
    typeof input.downloadUrl === "string" ? input.downloadUrl.trim() : "";
  if (!/^https?:\/\/.+/.test(downloadUrl)) {
    fields.downloadUrl = "Must start with http:// or https://";
  }

  const gameId = input.gameId;
  if (!isPositiveInteger(gameId)) {
    fields.gameId = "Select a valid target game";
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  return {
    ok: true,
    data: {
      title,
      description,
      version,
      downloadUrl,
      gameId: gameId as number,
    },
  };
}

export function validateUpdateModInput(
  body: unknown
): Validation<UpdateModInput> {
  const input = asObject(body);
  const fields: FieldErrors = {};
  const data: UpdateModInput = {};

  if (input.title !== undefined) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (title.length < 2 || title.length > 80) {
      fields.title = "Between 2 and 80 characters";
    } else {
      data.title = title;
    }
  }

  if (input.description !== undefined) {
    const description =
      typeof input.description === "string" ? input.description.trim() : "";
    if (description.length < 5 || description.length > 1000) {
      fields.description = "Between 5 and 1000 characters";
    } else {
      data.description = description;
    }
  }

  if (input.version !== undefined) {
    const version =
      typeof input.version === "string" ? input.version.trim() : "";
    if (version.length === 0 || version.length > 30) {
      fields.version = "Required (up to 30 characters)";
    } else {
      data.version = version;
    }
  }

  if (input.downloadUrl !== undefined) {
    const downloadUrl =
      typeof input.downloadUrl === "string" ? input.downloadUrl.trim() : "";
    if (!/^https?:\/\/.+/.test(downloadUrl)) {
      fields.downloadUrl = "Must start with http:// or https://";
    } else {
      data.downloadUrl = downloadUrl;
    }
  }

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return { ok: true, data };
}