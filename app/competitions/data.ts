import { competitions, ctftimeTeams, type Competition } from "@/lib/competitions";
import events from "./ctftime.json";

// Snapshot of https://ctftime.org/api/v1/events/{id}/ (UTC start) and
// /api/v1/teams/{host}/ (organizer country), collected December 18, 2026.
// Join by title and season so reordering the archive cannot shift the dates.
const calendar = new Map(events.map(event => [event.key, event]));
export const teams = Object.keys(ctftimeTeams) as (keyof typeof ctftimeTeams)[];
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const formats = ["Individual", "Team", "Unspecified"] as const;
export const stages = ["Qualifier", "Final", "Preseason", "Semifinal", "Other"] as const;
export const years = Array.from({ length: Math.max(...competitions.map(c => c.year)) - Math.min(...competitions.map(c => c.year)) + 1 },
  (_, i) => Math.min(...competitions.map(c => c.year)) + i);

function formatOf(r: Competition): typeof formats[number] {
  if (r.team === "sriadityavedantam" || r.team?.includes("(Solo)") || r.category === "Mathematics") return "Individual";
  if (r.team || r.category === "CyberPatriot") return "Team";
  return "Unspecified";
}

function stageOf(r: Competition): typeof stages[number] {
  if (/qual(s|ifier|ification)/i.test(r.name)) return "Qualifier";
  if (/preseason/i.test(r.name)) return "Preseason";
  if (/semifinal/i.test(r.detail ?? "") || r.placement === "Semifinalist") return "Semifinal";
  if (/final/i.test(r.name) || r.category === "FBLA") return "Final";
  return "Other";
}

export const records = competitions.map(r => {
  const key = `${r.year}|${r.name}`;
  const event = calendar.get(key);
  const format = formatOf(r);
  const team = format === "Team" ? (r.team === "The Teamless A" ? "The Teamless" : r.team) : undefined;
  const percent = typeof r.placement === "number" && r.fieldSize ? 100 * r.placement / r.fieldSize : null;
  const podium = typeof r.placement === "number" && r.placement <= 3;
  return {
    ...r, key, format, group: team, percent, podium, stage: stageOf(r),
    highlight: Boolean(r.featured || podium || (percent !== null && percent <= 5)),
    date: event?.date, country: event?.country, organizer: event?.host,
    month: event ? Number(event.date.slice(5, 7)) : 0,
    url: event && `https://ctftime.org/event/${event.id}/`,
    article: r.name === "PwnSec CTF 2026" ? "/blog/2026/09/13" : undefined,
  };
}).sort((a, b) => a.year - b.year || (a.date ?? "~").localeCompare(b.date ?? "~") || a.name.localeCompare(b.name, "en"));

export type Result = typeof records[number];
export type Ranked = Result & { percent: number; fieldSize: number; placement: number };
export const ranked = (r: Result): r is Ranked => r.percent !== null;
export const categories = Array.from(new Set(records.map(r => r.category))).sort();

export const defaults = { year: "", category: "", format: "", team: "", month: "", country: "" };
export type Filters = typeof defaults;
export function select(rows: Result[], filters: Filters) {
  return rows.filter(r =>
    (!filters.year || String(r.year) === filters.year) &&
    (!filters.category || r.category === filters.category) &&
    (!filters.format || r.format === filters.format) &&
    (!filters.team || r.group === filters.team) &&
    (!filters.month || String(r.month) === filters.month) &&
    (!filters.country || r.country === filters.country));
}

export function median(values: number[]) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
}

export function stats(rows: Result[]) {
  const percentages = rows.filter(ranked).map(r => r.percent);
  return {
    total: rows.length, known: percentages.length,
    top5: percentages.filter(n => n <= 5).length, top1: percentages.filter(n => n <= 1).length,
    podiums: rows.filter(r => r.podium).length, wins: rows.filter(r => r.placement === 1).length,
    median: median(percentages),
  };
}

export function ordinal(n: number) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th");
  return n.toLocaleString("en-US") + suffix;
}

export function dateLabel(r: Result) {
  return r.date ? `${months[r.month - 1]} ${Number(r.date.slice(-2))}, ${r.year}` : String(r.year);
}

export const top = (percent: number | null) => percent === null ? "—" : `Top ${percent.toFixed(percent < 0.1 ? 3 : 2)}%`;
export const countryName = (code: string) => new Intl.DisplayNames("en", { type: "region" }).of(code) ?? code;
export const bucketNames = ["Top 1%", "1–5%", "5–10%", "10–25%", "25–50%", "50–100%"];
export function buckets(rows: Result[]) {
  const counts = bucketNames.map(() => 0);
  for (const { percent } of rows.filter(ranked)) {
    counts[[1,5,10,25,50,100].findIndex(end => percent <= end)]++;
  }
  return counts;
}

export const ranks = ["Highlights", "All results", "Top 1%", "Top 5%", "Top 10%", "Podiums", "Wins"] as const;
export const orders = ["Newest", "Oldest", "Best percentage", "Best place", "Largest field"] as const;
export const archiveDefaults = { search: "", rank: "Highlights", stage: "", size: "", order: "Newest" };

export function archiveRows(rows: Result[], options: typeof archiveDefaults) {
  const term = options.search.trim().toLocaleLowerCase("en");
  const filtered = rows.filter(r => {
    if (term && ![r.name, r.team, r.detail, r.year, r.category, r.region].join(" ").toLocaleLowerCase("en").includes(term)) return false;
    if (options.stage && r.stage !== options.stage) return false;
    if (options.size && (r.fieldSize ?? 0) < Number(options.size)) return false;
    if (options.rank === "Highlights") return r.highlight;
    if (options.rank === "Podiums") return r.podium;
    if (options.rank === "Wins") return r.placement === 1;
    if (options.rank.startsWith("Top ")) return ranked(r) && r.percent <= parseInt(options.rank.slice(4));
    return true;
  });
  const place = (r: Result) => typeof r.placement === "number" ? r.placement : Infinity;
  return filtered.sort((a, b) => {
    if (options.order === "Best percentage") return (a.percent ?? Infinity) - (b.percent ?? Infinity);
    if (options.order === "Best place") return place(a) - place(b);
    if (options.order === "Largest field") return (b.fieldSize ?? 0) - (a.fieldSize ?? 0);
    const dir = options.order === "Oldest" ? 1 : -1;
    return dir * (a.year - b.year || (a.date && b.date ? a.date.localeCompare(b.date) : 0))
      || Number(!a.date) - Number(!b.date) || a.name.localeCompare(b.name, "en");
  });
}
