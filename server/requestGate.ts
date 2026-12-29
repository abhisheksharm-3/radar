/** Spaces out requests to one source and stops them for a while after a failure. */

const LONGEST_WAIT_MS = 3_000;

export type Turn = { kind: "go"; waitMs: number } | { kind: "busy" } | { kind: "blocked" };

export class RequestGate {
  #nextAt = 0;
  #blockedUntil = 0;
  readonly #gapMs: number;

  constructor(gapMs: number) {
    this.#gapMs = gapMs;
  }

  /** Reserves the next slot, unless the source is blocked or the queue is too long. */
  takeTurn(now: number): Turn {
    if (now < this.#blockedUntil) return { kind: "blocked" };
    const startAt = Math.max(now, this.#nextAt);
    if (startAt - now > LONGEST_WAIT_MS) return { kind: "busy" };
    this.#nextAt = startAt + this.#gapMs;
    return { kind: "go", waitMs: startAt - now };
  }

  block(now: number, forMs: number): void {
    this.#blockedUntil = Math.max(this.#blockedUntil, now + forMs);
  }
}
