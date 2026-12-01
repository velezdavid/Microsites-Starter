import type { APIRoute } from "astro";
import { shareLinkToken } from "../lib/content/preview";

/**
 * Mints a long-lived preview link for a given path (for sending outside the Studio, e.g. to a
 * client for review) instead of the Studio's own one-hour secret. Called from the Studio's
 * "Copiar enlace de vista previa" document action.
 */
// Called cross-origin from the Studio (sanity.studio / sanity.io), hence the open CORS: the
// response carries no secret of its own, only a path-scoped share link (see share.ts).
const CORS_HEADERS = { "Access-Control-Allow-Origin": "*" };

export const GET: APIRoute = ({ url }) => {
  const path = url.searchParams.get("path");
  if (!path || !path.startsWith("/")) return new Response("Missing or invalid path.", { status: 400, headers: CORS_HEADERS });
  const token = shareLinkToken(path);
  return new Response(JSON.stringify({ url: `/api/preview/share?path=${encodeURIComponent(path)}&token=${token}` }), {
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
};
