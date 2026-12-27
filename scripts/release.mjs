import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = fileURLToPath(new URL("../", import.meta.url));
const outputDir = join(projectDir, "dist");
const manifestFile = "release.json";
const manifestPath = join(outputDir, manifestFile);
const gitCommit = /^[0-9a-f]{40}$/;

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function verifyCheckout(commit) {
  // The Vercel CLI uploads the source tree without Git metadata.
  if (!existsSync(join(projectDir, ".git"))) return;
  const git = { cwd: projectDir, encoding: "utf8" };
  const head = execFileSync("git", ["rev-parse", "HEAD"], git).trim();
  const status = execFileSync("git", ["status", "--porcelain=v1"], git);
  if (head !== commit || status) {
    throw new Error("Build the release from a clean checkout of WEBXR_RELEASE_COMMIT.");
  }
}

function describeBuild(commit) {
  const files = readdirSync(outputDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(outputDir, join(entry.parentPath, entry.name)).split(sep).join("/"))
    .filter((file) => file !== manifestFile)
    .sort();
  if (!files.includes("index.html")) throw new Error("The build is missing index.html.");

  return {
    commit,
    sha256: Object.fromEntries(
      files.map((file) => [file, sha256(readFileSync(join(outputDir, file)))]),
    ),
  };
}

async function readServedFile(base, pathname) {
  const stagingHost = /^devtools-vr-starter-[a-z0-9]+-chaowalit-greepokes-projects\.vercel\.app$/;
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const protectedVercelOrigin =
    base.protocol === "https:" && !base.port && stagingHost.test(base.hostname);
  const response = await fetch(new URL(pathname, base), {
    cache: "no-store",
    headers: bypass && protectedVercelOrigin ? { "x-vercel-protection-bypass": bypass } : {},
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GET ${pathname} returned HTTP ${response.status}.`);
  return response;
}

const [command, requestedCommit = process.env.WEBXR_RELEASE_COMMIT, deploymentUrl] =
  process.argv.slice(2);
if (command === "write") {
  if (requestedCommit !== undefined) {
    if (!gitCommit.test(requestedCommit))
      throw new Error("WEBXR_RELEASE_COMMIT must be a full Git commit SHA.");
    verifyCheckout(requestedCommit);
  }
  const manifest = describeBuild(requestedCommit ?? null);
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
} else if (command === "verify") {
  if (!gitCommit.test(requestedCommit ?? "")) {
    throw new Error("Release verification requires a full Git commit SHA.");
  }
  const expected = describeBuild(requestedCommit);
  const expectedManifest = `${JSON.stringify(expected, null, 2)}\n`;
  if (readFileSync(manifestPath, "utf8") !== expectedManifest) {
    throw new Error("Local release.json does not match the requested commit and build files.");
  }

  if (deploymentUrl !== undefined) {
    const base = new URL(deploymentUrl);
    const response = await readServedFile(base, `/${manifestFile}`);
    if (
      base.protocol === "https:" &&
      !/(?:^|,)\s*no-store\s*(?:,|$)/i.test(response.headers.get("cache-control") ?? "")
    ) {
      throw new Error("The hosted release.json response must have Cache-Control: no-store.");
    }
    if ((await response.text()) !== expectedManifest) {
      throw new Error("Hosted release.json does not match the local build.");
    }
    for (const [file, digest] of Object.entries(expected.sha256)) {
      const pathname =
        file === "index.html" ? "/" : `/${file.split("/").map(encodeURIComponent).join("/")}`;
      const asset = await readServedFile(base, pathname);
      if (sha256(Buffer.from(await asset.arrayBuffer())) !== digest) {
        throw new Error(`The served bytes for ${pathname} do not match the local build.`);
      }
    }
  }

  console.log(
    `Verified ${requestedCommit} and ${Object.keys(expected.sha256).length} files${deploymentUrl !== undefined ? " over HTTP" : ""}.`,
  );
} else {
  throw new Error("Expected write or verify [commit] [deployment URL].");
}
