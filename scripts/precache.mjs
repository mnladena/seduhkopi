import { readdir, readFile, writeFile } from "node:fs/promises";
import { relative, join, sep } from "node:path";
import { createHash } from "node:crypto";

const files = await readdir("dist", { recursive: true, withFileTypes: true });
const paths = files
  .filter((f) => f.isFile())
  .map((f) => relative("dist", join(f.parentPath, f.name)).split(sep).join("/"))
  .sort();
const hash = createHash("sha256");
const core = ["/"];
const hasRive = paths.includes("rive/brewing.riv");
for (const path of paths) {
  hash.update(path).update(await readFile(join("dist", path)));
  if (
    path === "sw.js" ||
    (!hasRive && (path.endsWith(".wasm") || path.startsWith("_astro/rive.")))
  )
    continue;
  core.push("/" + path);
}
const sw = await readFile("dist/sw.js", "utf8");
await writeFile(
  "dist/sw.js",
  sw
    .replace("__VERSION__", hash.digest("hex").slice(0, 16))
    .replace("/* assets */", JSON.stringify(core).slice(1, -1)),
);
