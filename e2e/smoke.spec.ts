import { devices, expect, test } from "@playwright/test";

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
  // It names where real VR works and links browser support.
  await expect(page.locator("#xr-devices")).toContainText("Meta Quest Browser");
  await expect(page.getByRole("link", { name: /Which browsers have WebXR/ })).toHaveAttribute("href", /developer\.mozilla\.org/);
  await expect(page.getByRole("status")).toContainText("Click an object");
  expect(errors).toEqual([]);
});

test("a click on the cube picks it up and a second click drops it", async ({ page }) => {
  await page.goto("/");
  const canvas = page.locator("#stage canvas");
  await expect(canvas).toHaveAttribute("data-holding", "none");
  // The orbit centres on the cube, so it sits in the middle of the preview.
  await canvas.click();
  await expect(canvas).toHaveAttribute("data-holding", "cube");
  await canvas.click();
  await expect(canvas).toHaveAttribute("data-holding", "none");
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
