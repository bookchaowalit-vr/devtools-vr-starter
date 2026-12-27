import { describe, expect, it } from "vitest";
import { GRABBABLES, START_POINTS, STAND, TELEPORT_SPOTS, isOpenSpot } from "./layout";

describe("scene layout", () => {
  it("has the cube in the middle and more objects of different shapes and colours", () => {
    expect(GRABBABLES[0]).toMatchObject({ name: "cube", x: 0, z: 0 });
    expect(GRABBABLES.length).toBeGreaterThanOrEqual(3);
    expect(new Set(GRABBABLES.map((item) => item.shape)).size).toBe(GRABBABLES.length);
    expect(new Set(GRABBABLES.map((item) => item.color)).size).toBe(GRABBABLES.length);
    expect(new Set(GRABBABLES.map((item) => item.name)).size).toBe(GRABBABLES.length);
  });

  it("keeps the stands apart so each object can be reached on its own", () => {
    for (const a of GRABBABLES) {
      for (const b of GRABBABLES) {
        if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(STAND.width * 2);
      }
    }
  });

  it("marks teleport spots only where a teleport works, from either start and from every other spot", () => {
    expect(TELEPORT_SPOTS.length).toBeGreaterThan(0);
    for (const spot of TELEPORT_SPOTS) {
      for (const from of [...START_POINTS, ...TELEPORT_SPOTS])
        expect(isOpenSpot(spot, from)).toBe(true);
    }
  });

  it("rejects a spot under a stand or outside the edge", () => {
    expect(isOpenSpot({ x: 0, z: 0 }, { x: 0, z: 2 })).toBe(false);
    expect(isOpenSpot({ x: 6, z: 0 }, { x: 0, z: 2 })).toBe(false);
  });
});
