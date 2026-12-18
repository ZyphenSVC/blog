export type Bump = "major" | "minor" | "patch";

function parts(version: string) {
  const numbers = version.split(".").map(Number);
  if (numbers.length !== 3 || numbers.join(".") !== version ||
      !numbers.every(n => Number.isSafeInteger(n) && n >= 0) || numbers[1] >= 19) {
    throw new Error(`Invalid site version "${version}". Use major.minor.patch with minor between 0 and 18.`);
  }
  return numbers;
}

export function nextVersion(version: string, bump: Bump) {
  const [major, minor, patch] = parts(version);
  if (bump === "major" || (bump === "minor" && minor === 18)) return `${major + 1}.0.0`;
  if (bump === "minor") return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function parseChangelog(markdown: string, current: string) {
  const [intro, ...sections] = markdown.replaceAll("\r\n", "\n").split(/^## /m);
  const releases = sections.map(section => {
    const match = /^v(\S+) — (.+)\n\n(\d{4}-\d{2}-\d{2})\n\n([\s\S]+)$/.exec(section.trim());
    if (!match) throw new Error(`Invalid CHANGELOG.md entry near "${section.split("\n")[0]}".`);
    const [, version, title, date, body] = match;
    parts(version);
    if (!Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      throw new Error(`Invalid release date for v${version}.`);
    }
    return { version, title, date, body };
  });
  if (releases[0]?.version !== current) {
    throw new Error(`The newest CHANGELOG.md entry must match package.json v${current}.`);
  }
  for (let i = 1; i < releases.length; i++) {
    const newer = releases[i - 1];
    const older = releases[i];
    if (newer.date < older.date || newer.version.localeCompare(older.version, "en", { numeric: true }) <= 0) {
      throw new Error("List releases newest first, with a unique version for each entry.");
    }
  }
  return { intro: intro.replace(/^# Changelog\s+/, "").trim(), releases };
}
