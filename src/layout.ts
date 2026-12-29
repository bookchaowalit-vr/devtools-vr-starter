// Where things stand in the reference scene. Plain data so the layout can be
// checked against the teleport rules without three.js.
import { type Bounds, isValidTeleportTarget } from "./comfort";

export const PLAY_AREA: Bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };

/** Each grabbable object rests on its own stand, about 1 m high, so it is in reach. */
export const STAND = { width: 0.5, height: 0.9 } as const;
/** Grabbable objects are about 20 cm across. */
export const OBJECT_SIZE = 0.2;

export type GrabbableShape = "box" | "sphere" | "cylinder" | "cone";

export interface GrabbableSpec {
  name: string;
  shape: GrabbableShape;
  color: number;
  /** Floor position of the object's stand. */
  x: number;
  z: number;
}

// The cube stays in the middle (the preview orbits around it); the others stand in an arc behind it.
export const GRABBABLES: readonly GrabbableSpec[] = [
  { name: "cube", shape: "box", color: 0xf2a541, x: 0, z: 0 },
  { name: "ball", shape: "sphere", color: 0x4cc9a0, x: -1.3, z: -0.8 },
  { name: "can", shape: "cylinder", color: 0xa78bfa, x: 1.3, z: -0.8 },
  { name: "cone", shape: "cone", color: 0xf472b6, x: 0, z: -1.7 },
];

/** Radius of the circle of marked teleport spots around the stands. */
const SPOT_RADIUS = 3;

/**
 * Marked teleport spots: six faint rings on a 3 m circle around the stands. Any open floor inside the
 * play area works, but these are always valid: inside the edge, clear of the stands, and each one within
 * teleport range of every other spot and of both start positions.
 */
export const TELEPORT_SPOTS: readonly { x: number; z: number }[] = Array.from(
  { length: 6 },
  (_, index) => {
    const angle = (index * Math.PI) / 3;
    return { x: round(SPOT_RADIUS * Math.cos(angle)), z: round(SPOT_RADIUS * Math.sin(angle)) };
  },
);

/** Where the head starts: (0, 2) in a headset session, the orbit centre (0, 0) in the preview. */
export const START_POINTS: readonly { x: number; z: number }[] = [
  { x: 0, z: 2 },
  { x: 0, z: 0 },
];

/** True when a floor point is a teleport target from `from` and not under or touching a stand. */
export function isOpenSpot(
  spot: { x: number; z: number },
  from: { x: number; z: number },
): boolean {
  const onFloor = isValidTeleportTarget(
    { x: spot.x, y: 0, z: spot.z, normalY: 1 },
    from,
    PLAY_AREA,
  );
  const clear = GRABBABLES.every(
    (stand) => Math.hypot(spot.x - stand.x, spot.z - stand.z) > STAND.width,
  );
  return onFloor && clear;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
