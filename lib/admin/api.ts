import "server-only";
import { isValidObjectId } from "mongoose";
import { slugify } from "@/lib/utils";
import type { ResourceDef } from "./registry";

export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildListQuery(def: ResourceDef, params: URLSearchParams) {
  const q = (params.get("q") ?? "").trim().slice(0, 100);
  const status = params.get("status");
  const filter: Record<string, unknown> = {};
  if (q) filter.$or = def.search.map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } }));
  if (status && /^[A-Za-z]{2,20}$/.test(status)) filter.status = status;
  const page = Math.max(1, Number(params.get("page")) || 1);
  const limit = Math.min(100, Math.max(5, Number(params.get("limit")) || 20));
  return { filter, page, limit, skip: (page - 1) * limit };
}

export async function uniqueSlug(def: ResourceDef, base: string, excludeId?: string) {
  const root = slugify(base) || "item";
  let candidate = root;
  for (let i = 2; i < 200; i++) {
    const clash = await def.model.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!clash) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export const validId = (id: string) => isValidObjectId(id);
