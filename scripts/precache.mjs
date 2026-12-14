import { readdir, readFile, writeFile } from "node:fs/promises";
import { relative, join, sep } from "node:path";
import { createHash } from "node:crypto";

const files = await readdir("dist", { recursive: true, withFileTypes: true });
const paths = files
  .filter((f) => f.isFile())
  .map((f) => relative("dist", join(f.parentPath, f.name)).split(sep).join("/"))
  .sort();
const hash = createHash("sha256");
const core = {};
const optional = {};
for (const path of paths) {
  const content = await readFile(join("dist", path));
  hash.update(path).update(content);
  // The production page already contains the station and all six portraits.
  if (path === "assets/station.svg" || path.startsWith("assets/customers/"))
    continue;
  if (path === "sw.js" || path === "rive/README.txt") continue;
  const integrity =
    "sha256-" + createHash("sha256").update(content).digest("base64");
  if (
    path.endsWith(".wasm") ||
    path.startsWith("_astro/rive.") ||
    path.endsWith(".riv")
  ) {
    optional["/" + path] = integrity;
    continue;
  }
  core[path === "index.html" ? "/" : "/" + path] = integrity;
}
const sw = await readFile("dist/sw.js", "utf8");
await writeFile(
  "dist/sw.js",
  sw
    .replace(
      "__VERSION__",
      hash
        .update(JSON.stringify([core, optional]))
        .digest("hex")
        .slice(0, 16),
    )
    .replace("/* optional */", JSON.stringify(optional).slice(1, -1))
    .replace("/* assets */", JSON.stringify(core).slice(1, -1)),
);
