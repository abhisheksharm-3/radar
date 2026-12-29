import { describe, expect, it } from "vitest";
import { parseFeed } from "./parseFeed.ts";

const plane = { hex: "4BA8DA", lat: 51.5, lon: -0.4, seen_pos: 2.5 };

describe("parseFeed", () => {
  it("renames fields, trims the callsign and drops an emergency of none", () => {
    const [aircraft] = parseFeed({
      ac: [{ ...plane, flight: "TKJ6TJ  ", alt_baro: 13225, gs: 336.6, emergency: "none" }],
    });
    expect(aircraft).toMatchObject({
      hex: "4ba8da",
      callsign: "TKJ6TJ",
      altitude: 13225,
      speed: 336.6,
      positionAge: 2.5,
    });
    expect(aircraft?.emergency).toBeUndefined();
  });

  it("keeps planes on the ground", () => {
    expect(parseFeed({ ac: [{ ...plane, alt_baro: "ground" }] })[0]?.altitude).toBe("ground");
  });

  it("ignores a bad field but keeps the plane", () => {
    const [aircraft] = parseFeed({ ac: [{ ...plane, alt_baro: { x: 1 }, gs: "fast" }] });
    expect(aircraft?.hex).toBe("4ba8da");
    expect(aircraft?.altitude).toBeUndefined();
    expect(aircraft?.speed).toBeUndefined();
  });

  it("drops planes without a usable identity or position", () => {
    const noLatitude = { hex: "4ba8da", lon: -0.4 };
    const bad = [noLatitude, { ...plane, lat: 200 }, { ...plane, hex: "<img>" }, null, 7];
    expect(parseFeed({ ac: [...bad, plane] })).toHaveLength(1);
  });

  it("drops airport vehicles and masts, which are not planes", () => {
    const vehicles = [
      { ...plane, category: "C2" },
      { ...plane, t: "TWR" },
    ];
    expect(parseFeed({ ac: [...vehicles, { ...plane, category: "A3", t: "B738" }] })).toHaveLength(
      1,
    );
  });

  it.each([null, "down", {}, { ac: "none" }, { message: "Missing API key" }])(
    "throws for %j, which is not a feed",
    (body) => {
      expect(() => parseFeed(body)).toThrow();
    },
  );
});
