import { createHash } from "node:crypto";
import { devices, expect, type Locator, test } from "@playwright/test";
import * as THREE from "three";
import { GRABBABLES, OBJECT_SIZE, STAND, TELEPORT_SPOTS } from "../src/layout";

// The preview camera as scene.ts sets it up: 70° field of view, eye at (0, 1.6, 2.5), orbiting (0, 1, 0).
const START_EYE = new THREE.Vector3(0, 1.6, 2.5);
const START_TARGET = new THREE.Vector3(0, 1, 0);

/** Where a world point shows on the canvas, for a camera at `eye` looking at `target`; fails if it is off screen. */
async function screenPoint(canvas: Locator, eye: THREE.Vector3, target: THREE.Vector3, world: THREE.Vector3) {
  const box = await canvas.boundingBox();
  if (!box) throw new Error("the canvas has no size");
  const camera = new THREE.PerspectiveCamera(70, box.width / box.height, 0.05, 100);
  camera.position.copy(eye);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  const ndc = world.clone().project(camera);
  expect(Math.abs(ndc.x), "point is inside the canvas left to right").toBeLessThan(0.95);
  expect(Math.abs(ndc.y), "point is inside the canvas top to bottom").toBeLessThan(0.95);
  return { x: ((ndc.x + 1) / 2) * box.width, y: ((1 - ndc.y) / 2) * box.height };
}

/** Middle of a grabbable object as it rests on its stand. */
function objectCentre(name: string) {
  const spec = GRABBABLES.find((object) => object.name === name);
  if (!spec) throw new Error(`no grabbable named ${name}`);
  return new THREE.Vector3(spec.x, STAND.height + OBJECT_SIZE / 2, spec.z);
}

test("the release manifest identifies the files served by the production build", async ({ request }) => {
  const response = await request.get("/release.json");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/json");
  const release = await response.json() as { commit: string | null; sha256: Record<string, string> };
  expect(release.commit).toBe(process.env.WEBXR_RELEASE_COMMIT ?? null);
  expect(release.sha256["index.html"]).toMatch(/^[a-f0-9]{64}$/);
  expect(Object.keys(release.sha256).some((file) => file.endsWith(".js"))).toBe(true);

  for (const [file, digest] of Object.entries(release.sha256)) {
    const url = file === "index.html" ? "/" : `/${file.split("/").map(encodeURIComponent).join("/")}`;
    const asset = await request.get(url);
    expect(asset.ok(), url).toBe(true);
    expect(createHash("sha256").update(await asset.body()).digest("hex"), url).toBe(digest);
  }
});

test("inline preview renders and explains why VR is unavailable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("#stage canvas")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-xr", "inline");
  await expect(page.getByRole("button", { name: /VR not available|no WebXR/ })).toBeDisabled();
  await expect(page.getByRole("status")).toContainText("3D preview");
  // With no headset there is still something to press, and it says it is emulated.
  await expect(page.getByRole("link", { name: "Try emulator" })).toHaveAttribute("href", /emulate=quest3/);
  await expect(page.getByRole("button", { name: "Copy Quest link" })).toBeEnabled();
  // Every control, link or button, wears the display font.
  for (const control of await page.locator("button, .secondary").all()) {
    await expect(control).toHaveCSS("font-family", /Oxanium Variable/);
  }
  // It names where real VR works and links browser support.
  await expect(page.locator("#xr-devices")).toContainText("Meta Quest Browser");
  await expect(page.getByRole("link", { name: /Which browsers have WebXR/ })).toHaveAttribute("href", /developer\.mozilla\.org/);
  await expect(page.getByRole("status")).toContainText("Click an object");
  expect(errors).toEqual([]);
});

for (const { name } of GRABBABLES) {
  test(`a click on the ${name} picks it up and a second click drops it`, async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("#stage canvas");
    await expect(canvas).toHaveAttribute("data-holding", "none");
    await canvas.click({ position: await screenPoint(canvas, START_EYE, START_TARGET, objectCentre(name)) });
    await expect(canvas).toHaveAttribute("data-holding", name);
    // A held object follows the view; any click drops it.
    await canvas.click();
    await expect(canvas).toHaveAttribute("data-holding", "none");
  });
}

test("a click on a teleport ring moves the player there", async ({ page }) => {
  await page.goto("/");
  const canvas = page.locator("#stage canvas");
  // The ring at front right (1.5, -2.6). Click its left edge: from the start view its middle sits just behind the can's stand.
  const spot = TELEPORT_SPOTS.find((ring) => ring.x > 0 && ring.z < 0);
  if (!spot) throw new Error("no teleport ring at front right");
  const onRing = new THREE.Vector3(spot.x - 0.31, 0, spot.z);
  await canvas.click({ position: await screenPoint(canvas, START_EYE, START_TARGET, onRing) });
  await expect(canvas).toHaveAttribute("data-holding", "none");
  // The view moved by the same step: the can is now where the new view puts it, far from where it was.
  const step = new THREE.Vector3(onRing.x - START_TARGET.x, 0, onRing.z - START_TARGET.z);
  const eye = START_EYE.clone().add(step);
  const target = START_TARGET.clone().add(step);
  const before = await screenPoint(canvas, START_EYE, START_TARGET, objectCentre("can"));
  const after = await screenPoint(canvas, eye, target, objectCentre("can"));
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(150);
  await canvas.click({ position: after });
  await expect(canvas).toHaveAttribute("data-holding", "can");
});

test.describe("on a phone", () => {
  // Pixel 7 without its browser type: a describe group cannot switch browsers, and Chromium is what CI installs.
  const { defaultBrowserType: _browser, ...pixel } = devices["Pixel 7"];
  test.use(pixel);

  test("the preview says to drag with a finger", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("status")).toContainText("Drag with a finger to look around");
    await expect(page.getByRole("status")).toContainText("Tap an object");
    await expect(page.getByRole("status")).not.toContainText("arrow keys");
  });
});

test("a touch on the preview switches the help to finger wording", async ({ page }) => {
  // A touch laptop used with a mouse starts with the mouse wording; the first touch on the scene changes it.
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Click an object");
  await page.locator("#stage canvas").dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, bubbles: true });
  await expect(page.getByRole("status")).toContainText("Drag with a finger to look around");
  await page.locator("#stage canvas").dispatchEvent("pointerdown", { pointerType: "mouse", isPrimary: true, bubbles: true });
  await expect(page.getByRole("status")).toContainText("Click an object");
});

test("comfort settings persist across reloads", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Comfort settings").click();
  await page.getByLabel("90°").check();
  await page.getByLabel(/Seated mode/).check();
  await page.reload();
  await page.getByText("Comfort settings").click();
  await expect(page.getByLabel("90°")).toBeChecked();
  await expect(page.getByLabel(/Seated mode/)).toBeChecked();
  await expect(page.getByLabel(/Comfort vignette/)).toBeChecked();
});

test("emulated Quest 3 enters and exits an immersive session", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?emulate=quest3");
  await expect(page.locator("html")).toHaveAttribute("data-xr-emulated", "quest3");
  const enter = page.getByRole("button", { name: "Enter VR" });
  await expect(enter).toBeEnabled();
  await enter.click();
  await expect(page.locator("html")).toHaveAttribute("data-xr", "immersive");
  // The emulator covers the page during a session like a headset does, so exit
  // through the keyboard, which also proves the control is keyboard-operable.
  await page.getByRole("button", { name: "Exit VR" }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-xr", "inline");
  expect(errors).toEqual([]);
});
