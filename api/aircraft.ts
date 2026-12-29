/** GET /api/aircraft?lat&lon&radius: live planes for one rounded area. */
import { Feed } from "../server/feed.ts";
import { parseArea } from "../shared/area.ts";

const feed = new Feed();

function reply(status: number, body: unknown, cacheControl: string): Response {
  return Response.json(body, { status, headers: { "Cache-Control": cacheControl } });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "GET") return reply(405, { error: "Use GET" }, "no-store");
    const area = parseArea(new URL(request.url).searchParams);
    if (!area) return reply(400, { error: "Send lat, lon and radius 100 or 250" }, "no-store");
    const loaded = await feed.load(area);
    if (!loaded) return reply(503, { error: "No flight feed is answering" }, "no-store");
    const edgeSeconds = Math.max(1, Math.floor(loaded.freshForMs / 1_000));
    return reply(200, loaded.snapshot, `public, max-age=0, s-maxage=${edgeSeconds}`);
  },
};
