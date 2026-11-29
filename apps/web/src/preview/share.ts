import type { APIRoute } from "astro";
import { validateShareLink } from "../lib/content/preview";

/** Redeems a long-lived share link (see mint.ts): sets the preview cookie and redirects to its path. */
export const GET: APIRoute = ({ url }) => {
  const path = url.searchParams.get("path") ?? "/";
  const cookie = validateShareLink(url);
  if (!cookie) return new Response("Invalid or expired share link.", { status: 401 });
  return new Response(null, { status: 307, headers: { Location: path, "Set-Cookie": cookie } });
};
