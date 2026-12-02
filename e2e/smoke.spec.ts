import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";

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
  expect(errors).toEqual([]);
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
