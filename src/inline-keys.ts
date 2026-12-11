// Keyboard look-around for the inline 3D preview. OrbitControls' own key
// handling pans with the arrows; for a "look around" preview the arrows rotate.

/** Radians turned per arrow-key press. */
export const KEY_ROTATE_STEP = Math.PI / 24;

/** A press that moves less than this many CSS pixels is a click or tap, not a look-around drag. */
export const CLICK_SLOP_PX = 6;

/** True when a pointer went down and up close enough together to count as a click. */
export function isClick(down: { x: number; y: number }, up: { x: number; y: number }): boolean {
  return Math.hypot(up.x - down.x, up.y - down.y) < CLICK_SLOP_PX;
}

/** Rotation for one key press as [left, up] radians, or null when the key is not a look key. */
export function keyRotation(key: string): [number, number] | null {
  switch (key) {
    case "ArrowLeft":
      return [KEY_ROTATE_STEP, 0];
    case "ArrowRight":
      return [-KEY_ROTATE_STEP, 0];
    case "ArrowUp":
      return [0, KEY_ROTATE_STEP];
    case "ArrowDown":
      return [0, -KEY_ROTATE_STEP];
    default:
      return null;
  }
}
