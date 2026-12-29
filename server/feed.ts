/** Loads planes for an area from the first working source, sharing and reusing replies. */
import type { Snapshot } from "../shared/aircraft.ts";
import { type Area, areaQuery } from "../shared/area.ts";
import { parseFeed } from "./parseFeed.ts";
import { RequestGate } from "./requestGate.ts";
import { SOURCES, type Source } from "./sources.ts";

const TIMEOUT_MS = 6_000;
const FAILURE_PAUSE_MS = 30_000;
const RATE_LIMIT_PAUSE_MS = 60_000;
const KEEP_STALE_MS = 5 * 60_000;
const USER_AGENT = "radar/3.0 (+https://github.com/abhisheksharm-3/radar)";

interface LoadedSnapshot {
  snapshot: Snapshot;
  /** Milliseconds this reply may still be reused. Zero or less means it is stale. */
  freshForMs: number;
}

interface Entry {
  snapshot: Snapshot;
  expiresAt: number;
}

class SourceError extends Error {
  readonly pauseMs: number;

  constructor(message: string, pauseMs: number) {
    super(message);
    this.pauseMs = pauseMs;
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function rateLimitPause(response: Response): number {
  const seconds = Number(response.headers.get("retry-after"));
  return seconds > 0 ? seconds * 1_000 : RATE_LIMIT_PAUSE_MS;
}

export class Feed {
  readonly #entries = new Map<string, Entry>();
  readonly #pending = new Map<string, Promise<Entry | null>>();
  readonly #sources = SOURCES.map((source) => ({ source, gate: new RequestGate(source.gapMs) }));
  readonly #fetch: typeof fetch;
  readonly #now: () => number;

  constructor(fetchFrom: typeof fetch = fetch, now: () => number = Date.now) {
    this.#fetch = fetchFrom;
    this.#now = now;
  }

  /** Returns null only when every source failed and no reply under five minutes old is left. */
  async load(area: Area): Promise<LoadedSnapshot | null> {
    const key = areaQuery(area);
    const cached = this.#entries.get(key);
    const isFresh = cached !== undefined && cached.expiresAt > this.#now();
    const entry = isFresh ? cached : ((await this.#refreshOnce(key, area)) ?? cached);
    if (!entry || this.#now() - entry.snapshot.fetchedAt > KEEP_STALE_MS) return null;
    return { snapshot: entry.snapshot, freshForMs: entry.expiresAt - this.#now() };
  }

  #refreshOnce(key: string, area: Area): Promise<Entry | null> {
    const running = this.#pending.get(key);
    if (running) return running;
    const started = this.#refresh(key, area).finally(() => this.#pending.delete(key));
    this.#pending.set(key, started);
    return started;
  }

  /** A busy source ends the search: only a failing one may spend the fallback's small budget. */
  async #refresh(key: string, area: Area): Promise<Entry | null> {
    for (const { source, gate } of this.#sources) {
      const turn = gate.takeTurn(this.#now());
      if (turn.kind === "busy") return null;
      if (turn.kind === "blocked") continue;
      if (turn.waitMs > 0) await sleep(turn.waitMs);
      try {
        const snapshot = await this.#request(source, area);
        const entry = { snapshot, expiresAt: snapshot.fetchedAt + source.freshMs };
        this.#store(key, entry);
        return entry;
      } catch (error) {
        const pauseMs = error instanceof SourceError ? error.pauseMs : FAILURE_PAUSE_MS;
        gate.block(this.#now(), pauseMs);
        console.warn(`${source.name} failed, paused for ${pauseMs} ms:`, error);
      }
    }
    return null;
  }

  async #request(source: Source, area: Area): Promise<Snapshot> {
    const fetchFeed = this.#fetch;
    const response = await fetchFeed(source.url(area), {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 429) throw new SourceError("rate limited", rateLimitPause(response));
    if (!response.ok) throw new SourceError(`status ${response.status}`, FAILURE_PAUSE_MS);
    const aircraft = parseFeed(await response.json());
    return { source: source.name, fetchedAt: this.#now(), aircraft };
  }

  #store(key: string, entry: Entry): void {
    for (const [oldKey, old] of this.#entries) {
      if (this.#now() - old.snapshot.fetchedAt > KEEP_STALE_MS) this.#entries.delete(oldKey);
    }
    this.#entries.set(key, entry);
  }
}
