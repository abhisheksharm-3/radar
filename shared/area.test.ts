import { describe, expect, it } from "vitest";
import { parseArea, snapArea } from "./area.ts";

const parse = (query: string) => parseArea(new URLSearchParams(query));

describe("snapArea", () => {
  it.each([
    [51.47, -0.45, 100, 51, 0],
    [51.1, 0.2, 100, 51, 0],
    [28.56, 77.1, 250, 28, 78],
    [-33.9, 151.2, 100, -34, 151],
    [0, 179.9, 100, 0, -180],
  ] as const)("puts %s, %s at %s nm on the shared grid", (lat, lon, radius, gridLat, gridLon) => {
    expect(snapArea(lat, lon, radius)).toStrictEqual({ lat: gridLat, lon: gridLon, radius });
  });
});

describe("parseArea", () => {
  it("rounds a valid request", () => {
    expect(parse("lat=51.47&lon=-0.45&radius=100")).toStrictEqual({ lat: 51, lon: 0, radius: 100 });
  });

  it.each([
    "",
    "lat=&lon=0&radius=100",
    "lat=91&lon=0&radius=100",
    "lat=0&lon=181&radius=100",
    "lat=NaN&lon=0&radius=100",
    "lat=1e1&lon=0&radius=100",
    "lat=0&lon=0/../../admin&radius=100",
    "lat=0&lon=0&radius=9999",
    "lat=0&lon=0",
  ])("rejects %j", (query) => {
    expect(parse(query)).toBeNull();
  });
});
