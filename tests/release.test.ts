import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { nextVersion, parseChangelog } from "../lib/releases";
import site from "../package.json";

test("features roll over at 19 and patches never trigger a major bump", () => {
  assert.equal(nextVersion("4.8.0", "patch"), "4.8.1");
  assert.equal(nextVersion("4.8.1", "minor"), "4.9.0");
  assert.equal(nextVersion("4.17.6", "minor"), "4.18.0");
  assert.equal(nextVersion("4.18.19", "patch"), "4.18.20");
  assert.equal(nextVersion("4.18.20", "minor"), "5.0.0");
  assert.equal(nextVersion("4.8.3", "major"), "5.0.0");
  for (const invalid of ["4.19.0", "4.-1.0", "v4.1.0", "4.8", "4.08.2"]) {
    assert.throws(() => nextVersion(invalid, "patch"), /Invalid site version/);
  }
});

test("the current release matches the package and the history goes back to Gatsby", () => {
  const source = readFileSync("CHANGELOG.md", "utf8");
  const { releases } = parseChangelog(source, site.version);
  assert.equal(releases.at(-1)?.version, "1.0.0");
  assert.ok(releases.some(r => r.version === "4.8.0"));
  assert.throws(() => parseChangelog(source, "0.1.0"), /must match/);
  assert.throws(() => parseChangelog(source + "\n" + source, site.version), /newest first/);
  assert.throws(() => parseChangelog(source.replace("2021-10-22", "2021-02-30"), site.version), /Invalid release date/);
});

test("a build preserves the version and a release updates both files and the rendered timeline", t => {
  const cwd = mkdtempSync(path.join(tmpdir(), "blog-releases-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(path.join(cwd, "lib"));
  const entry = "# Changelog\n\nSite history.\n\n## v4.18.1 — Previous\n\n2021-10-22\n\nInitial entry.\n";
  writeFileSync(path.join(cwd, "CHANGELOG.md"), entry);
  writeFileSync(path.join(cwd, "package.json"), JSON.stringify({ version: "4.18.1", private: true }));
  const read = (file: string) => readFileSync(path.join(cwd, file), "utf8");
  const tsx = createRequire(path.resolve("package.json")).resolve("tsx");
  const run = (...args: string[]) => spawnSync(process.execPath,
    ["--import", tsx, path.resolve("scripts/release.ts"), ...args], { cwd, encoding: "utf8" });

  const build = run("build");
  assert.equal(build.status, 0, build.stderr);
  assert.equal(read("CHANGELOG.md"), entry);
  assert.equal(JSON.parse(read("package.json")).version, "4.18.1");
  assert.equal(run("patch", "Missing description").status, 1);
  assert.equal(read("CHANGELOG.md"), entry);

  const bump = run("minor", "New feature", "Visit the [Lab](https://zyphensvc.com/lab).");
  assert.equal(bump.status, 0, bump.stderr);
  assert.deepEqual(JSON.parse(read("package.json")), { version: "5.0.0", private: true });
  const { releases } = parseChangelog(read("CHANGELOG.md"), "5.0.0");
  assert.equal(releases[1].version, "4.18.1");
  const data = JSON.parse(read("lib/generated-changelog.json"));
  assert.equal(data.releases[0].title, "New feature");
  assert.match(data.releases[0].html, /href="\/lab"/);
});
