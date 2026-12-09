import type { NextRequest } from "next/server";
import { destroySession } from "@/lib/auth";
import { isSameOrigin, jsonError, jsonOk } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return jsonError("Invalid request origin.", 403);
  await destroySession();
  return jsonOk();
}
