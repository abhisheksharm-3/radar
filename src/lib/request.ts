/** Fetches JSON and checks its shape, so nothing unverified reaches the screens. */
import * as v from "valibot";

class RequestError extends Error {
  readonly status: number;

  constructor(url: string, status: number) {
    super(`${new URL(url, location.origin).host} answered ${status}`);
    this.status = status;
  }
}

export async function requestJson<T>(
  url: string,
  schema: v.GenericSchema<unknown, T>,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new RequestError(url, response.status);
  return v.parse(schema, await response.json());
}

/** Like requestJson, but an unknown item (404) is an answer, not a failure. */
export async function requestJsonOrNull<T>(
  url: string,
  schema: v.GenericSchema<unknown, T>,
  signal: AbortSignal,
): Promise<T | null> {
  try {
    return await requestJson(url, schema, signal);
  } catch (error) {
    if (error instanceof RequestError && error.status === 404) return null;
    throw error;
  }
}
