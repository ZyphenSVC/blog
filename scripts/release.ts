import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { markdownToHtml } from "../lib/markdown";
import { nextVersion, parseChangelog } from "../lib/releases";

// Keep repository links usable on GitHub while staying on the current preview host.
function render(markdown: string) {
  return markdownToHtml(markdown.replaceAll("](https://zyphensvc.com/", "](/"));
}

async function main() {
  const [action, title, body, ...extra] = process.argv.slice(2);
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const source = readFileSync("CHANGELOG.md", "utf8");
  const current = parseChangelog(source, pkg.version);
  if (action === "tag") {
    // Sign only the committed version, never an unreleased working copy.
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    for (const file of ["package.json", "CHANGELOG.md"]) {
      const committed = execFileSync("git", ["show", `${head}:${file}`], { encoding: "utf8" });
      if (committed !== readFileSync(file, "utf8")) {
        throw new Error(`Commit the changes in ${file} before tagging v${pkg.version}.`);
      }
    }
    execFileSync("git", ["tag", "-s", "-m", current.releases[0].title, `v${pkg.version}`, head], { stdio: "inherit" });
    return;
  }

  let markdown = source;
  if (action === "major" || action === "minor" || action === "patch") {
    if (!title?.trim() || !body?.trim() || extra.length || /[\r\n]/.test(title) || /^## /m.test(body)) {
      throw new Error('Provide a one-line title and a description in separate quotes.');
    }
    pkg.version = nextVersion(pkg.version, action);
    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date());
    const entry = `## v${pkg.version} — ${title.trim()}\n\n${date}\n\n${body.trim()}\n\n`;
    markdown = source.replace(/^## /m, () => entry + "## ");
  } else if (action !== "build") {
    throw new Error('Usage: pnpm run release <major|minor|patch> "Title" "Description"');
  }

  const { intro, releases } = markdown === source ? current : parseChangelog(markdown, pkg.version);
  const data = {
    intro: await render(intro),
    releases: await Promise.all(releases.map(async ({ body, ...release }) => ({
      ...release, html: await render(body),
    }))),
  };
  if (markdown !== source) {
    writeFileSync("CHANGELOG.md", markdown);
    writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
  }
  writeFileSync("lib/generated-changelog.json", JSON.stringify(data, null, 2) + "\n");
  console.log(`Site v${pkg.version} · ${releases.length} changelog entries`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
