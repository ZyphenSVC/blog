import assert from "node:assert/strict";
import test from "node:test";
import { competitions } from "../lib/competitions";
import { archiveDefaults, archiveRows, buckets, defaults, median, records, select, stats } from "../app/competitions/data";
import calendar from "../app/competitions/ctftime.json";
import world from "../app/competitions/world.json";

test("the dashboard preserves the archive and separates podiums from field-based highlights", () => {
  assert.equal(records.length, competitions.length);
  assert.equal(new Set(records.map(r => r.key)).size, records.length);
  const { total, known, top5, top1, podiums, wins } = stats(records);
  assert.deepEqual([total, known, top5, top1, podiums, wins], [137, 128, 30, 11, 6, 3]);
  assert.deepEqual(buckets(records), [11, 19, 17, 29, 19, 33]);
  assert.equal(archiveRows(records, archiveDefaults).length, 40);
  const kossack = records.find(r => r.name === "Kossack Exam")!;
  assert.equal(kossack.percent, 6);
  assert.ok(kossack.highlight);
  const finals = records.find(r => r.name === "CSAW CTF Final Round 2026")!;
  assert.equal(finals.regionalPlacement, 9);
  assert.equal(finals.percent, 100 * 17 / 46);
  assert.ok(finals.highlight);
  assert.equal(stats(records.filter(r => r.category === "CyberPatriot")).known, 0);
});

test("dates, organizers and map shapes are tied to real archive entries", () => {
  assert.equal(new Set(calendar.map(e => e.id)).size, calendar.length);
  assert.equal(new Set(calendar.map(e => e.key)).size, calendar.length);
  assert.equal(records.filter(r => r.date).length, calendar.length);
  const countries = new Set(calendar.map(e => e.country).filter(Boolean));
  assert.equal(countries.size, 24);
  assert.equal(records.filter(r => r.country).length, 106);
  for (const country of countries) assert.ok(world.some(shape => shape.code === country));
  for (const row of records) {
    if (!row.date) {
      assert.equal(row.month, 0);
      continue;
    }
    assert.equal(new Date(row.date).getUTCFullYear(), row.year);
    assert.equal(new Date(row.date).getUTCMonth() + 1, row.month);
    assert.match(row.url!, /^https:\/\/ctftime\.org\/event\/\d+\/$/);
  }
  assert.equal(select(records, { ...defaults, year: "2026", month: "9" }).length, 4);
  assert.equal(select(records, { ...defaults, month: "0" }).length, 21);
});

test("format, team and country filters intersect without counting personal results twice", () => {
  const solo = select(records, { ...defaults, format: "Individual" });
  assert.equal(solo.length, 12);
  assert.ok(solo.some(r => r.team === "Egg Heads (Solo)"));
  assert.ok(!solo.some(r => r.group));
  assert.equal(select(records, { ...defaults, category: "FBLA", format: "Team" }).length, 0);
  assert.equal(select(records, { ...defaults, team: "The Teamless" }).length, 24);
  assert.equal(select(records, { ...defaults, team: "The Hack Pack", year: "2026", country: "SA" }).length, 1);
  assert.equal(median([12,3,2,9]), 6);
  assert.equal(median([]), null);
});

test("archive search, ranks, stage, minimum size and ordering compose", () => {
  const results = archiveRows(records, { ...archiveDefaults, search: "csaw", rank: "Top 1%", stage: "Qualifier", size: "500" });
  assert.deepEqual(results.map(r => r.key), ["2026|CSAW CTF Qualification Round 2026"]);
  const all = { ...archiveDefaults, rank: "All results" };
  assert.equal(archiveRows(records, all).length, 137);
  assert.equal(archiveRows(records, { ...all, order: "Oldest" })[0].year, 2018);
  assert.equal(archiveRows(records, { ...all, order: "Best percentage" })[0].key, "2019|PicoCTF 2019");
  assert.equal(archiveRows(records, { ...all, order: "Best place" })[0].placement, 1);
  assert.equal(archiveRows(records, { ...all, rank: "Top 5%" }).length, 30);
});
