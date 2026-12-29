import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { snapArea } from "../shared/area.ts";
import { Feed } from "./feed.ts";

const london = snapArea(51.47, -0.45, 100);
const planes = { ac: [{ hex: "4ba8da", lat: 51.5, lon: -0.4 }] };

type Reply = () => Response;
const ok: Reply = () => Response.json(planes);
const broken: Reply = () => new Response("down", { status: 500 });

let calls: string[];
let main: Reply;
let fallback: Reply;
let feed: Feed;

const pass = (seconds: number) => vi.advanceTimersByTimeAsync(seconds * 1_000);

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  calls = [];
  main = ok;
  fallback = ok;
  feed = new Feed(async (input) => {
    const isMain = String(input).includes("adsb.fi");
    calls.push(isMain ? "main" : "fallback");
    return isMain ? main() : fallback();
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Feed", () => {
  it("makes one request for many visitors in the same area", async () => {
    await Promise.all([feed.load(london), feed.load(london), feed.load(london)]);
    await pass(14);
    await feed.load(london);
    expect(calls).toEqual(["main"]);
  });

  it.each<[string, Reply]>([
    ["an error status", broken],
    ["a reply that is not a feed", () => Response.json({ message: "Missing API key" })],
    ["a rate limit", () => new Response(null, { status: 429 })],
  ])("switches to the fallback after %s", async (_, reply) => {
    main = reply;
    expect((await feed.load(london))?.snapshot.source).toBe("adsb.lol");
  });

  it("leaves a rate-limited source alone for as long as it asks, then goes back", async () => {
    main = () => new Response(null, { status: 429, headers: { "Retry-After": "120" } });
    await feed.load(london);
    main = ok;
    await pass(119);
    expect((await feed.load(london))?.snapshot.source).toBe("adsb.lol");
    await pass(61);
    expect((await feed.load(london))?.snapshot.source).toBe("adsb.fi");
    expect(calls).toEqual(["main", "fallback", "fallback", "main"]);
  });

  it("serves old planes with their real time when both sources fail, for five minutes", async () => {
    const first = await feed.load(london);
    main = broken;
    fallback = broken;
    await pass(60);
    const stale = await feed.load(london);
    expect(stale?.snapshot.fetchedAt).toBe(first?.snapshot.fetchedAt);
    expect(stale?.freshForMs).toBeLessThan(0);
    await pass(241);
    expect(await feed.load(london)).toBeNull();
  });

  it("does not spend the fallback when the main source is only busy", async () => {
    const areas = [0, 10, 20, 30, 40, 50].map((lon) => snapArea(0, lon, 100));
    const loads = Promise.all(areas.map((area) => feed.load(area)));
    await pass(10);
    expect((await loads).filter(Boolean)).toHaveLength(3);
    expect(calls).toEqual(["main", "main", "main"]);
  });
});
