import { describe, expect, it } from "vitest";
import { CLICK_SLOP_PX, KEY_ROTATE_STEP, isClick, keyRotation } from "./inline-keys";

describe("inline preview arrow keys", () => {
  it("maps each arrow to one rotation step", () => {
    expect(keyRotation("ArrowLeft")).toEqual([KEY_ROTATE_STEP, 0]);
    expect(keyRotation("ArrowRight")).toEqual([-KEY_ROTATE_STEP, 0]);
    expect(keyRotation("ArrowUp")).toEqual([0, KEY_ROTATE_STEP]);
    expect(keyRotation("ArrowDown")).toEqual([0, -KEY_ROTATE_STEP]);
  });

  it("ignores other keys so Tab and Enter keep working", () => {
    for (const key of ["Tab", "Enter", " ", "a"]) expect(keyRotation(key)).toBeNull();
  });
});

describe("inline preview click or drag", () => {
  it("counts a still press as a click", () => {
    expect(isClick({ x: 10, y: 10 }, { x: 10, y: 10 })).toBe(true);
    expect(isClick({ x: 10, y: 10 }, { x: 13, y: 13 })).toBe(true);
  });

  it("counts a drag past the slop as look-around, not a click", () => {
    expect(isClick({ x: 10, y: 10 }, { x: 10 + CLICK_SLOP_PX, y: 10 })).toBe(false);
    expect(isClick({ x: 0, y: 0 }, { x: 40, y: -30 })).toBe(false);
  });
});
