import { readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { extname, join } from "node:path";

const ignored = new Set([".git", "node_modules"]);
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

const files = await walk(".");
const sourceFiles = files.filter(path => [".js", ".mjs", ".cjs"].includes(extname(path)));
const jsonFiles = files.filter(path => extname(path) === ".json");
const failures = [];

for (const file of sourceFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) failures.push({ file, message: (result.stderr || result.stdout || "Syntax check failed").trim() });
}

for (const file of jsonFiles) {
  try {
    const { readFile } = await import("node:fs/promises");
    JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    failures.push({ file, message: "Invalid JSON: " + error.message });
  }
}

if (failures.length) {
  for (const failure of failures) {
    process.stderr.write("\n[FAIL] " + failure.file + "\n" + failure.message + "\n");
  }
  process.stderr.write("\nProject verification failed: " + failures.length + " issue(s).\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Project verification passed: " + sourceFiles.length + " JavaScript files and " + jsonFiles.length + " JSON files checked.\n");
}
