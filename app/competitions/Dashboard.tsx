"use client";

import { useState } from "react";
import Link from "next/link";
import { Archive, Pick } from "./Archive";
import { Calendar, Comparison, Distribution, Geography, TeamHistory } from "./Breakdowns";
import { Performance, Place } from "./Performance";
import { categories, countryName, defaults, formats, months, records, select, stats, teams, years, type Filters } from "./data";

const honors = [
  ["CSAW CTF Final Round 2026", "North American finalist"],
  ["CSAW CTF Qualification Round 2026", "The Hack Pack · qualifier"],
  ["K3RN3LCTF", "The Teamless · 2021"],
  ["picoCTF 2022", "The Teamless A"],
  ["PicoCTF 2019", "Individual · Egg Heads"],
  ["NCL Spring 2021 Individual Game", "Three consecutive individual top 1% finishes"],
  ["National Cyber Scholarship Competition 2021", "2nd in Georgia · $3,000 scholarship"],
  ["CyberPatriot XIV", "Three consecutive Georgia titles · 2020–22"],
  ["FBLA National Leadership Conference", "Management Information Systems · 7th in 2021, 8th in 2022"],
  ["Kossack Exam", "University of Georgia · 2023"],
] as const;

function Highlights() {
  return (
    <section className="history-section" id="honors">
      <div className="history-heading"><h2>Hall of fame.</h2><span>Selected career milestones</span></div>
      <ul className="history-honors">
        {honors.map(([title, note]) => {
          const row = records.find(r => r.name === title);
          if (!row) return null;
          return (
            <li key={row.key}>
              <div>
                <h3>{row.url ? <a href={row.url}>{title} ↗</a> : title}</h3>
                <p>{note}</p>
              </div>
              <Place row={row} />
            </li>
          );
        })}
      </ul>
      <article className="history-solve">
        <div>
          <p>PwnSec CTF 2026 · Cryptography · Sole solver</p>
          <h3>The One Hit Wonder</h3>
          <p>The Hack Pack finished 29th out of 521 teams. I was the only competitor to solve this challenge.</p>
        </div>
        <Link href="/blog/2026/09/13">Read the write-up →</Link>
      </article>
    </section>
  );
}

function Method() {
  return (
    <details className="history-method" id="method">
      <summary>How I count results and calculate placements</summary>
      <p>Each result is a recorded event or round. Qualifiers, finals and preseason rounds count separately. If two of my teams entered the same event, I keep the higher finish. Years without records indicate gaps in this archive.</p>
      <p>Top percentage is 100 × place ÷ field size. A smaller number is better. Top 1% finishes also count toward the top 5%. I use overall rankings for percentages, including CSAW, and include state podiums in the podium and win counts. I leave out results without an exact rank and field size when calculating percentages.</p>
      <p>Results come from my CV, my older portfolio and <a href="https://ctftime.org/">CTFtime</a>. Team entries reflect the team’s published standings. I count personal accounts and explicitly solo results as individual entries. FBLA entries have no recorded format. The Teamless A is grouped with The Teamless.</p>
      <p>CTFtime field sizes use the last published place. Older records retain their original field sizes and placements, which can differ from current standings. Event links for those records provide context. Calendar dates are UTC starts. The map uses the organizer’s listed country and <a href="https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/">Natural Earth boundaries</a>.</p>
    </details>
  );
}

export function Dashboard() {
  const [filters, setFilters] = useState(defaults);
  const rows = select(records, filters);
  const s = stats(rows);
  const active = Object.values(filters).some(Boolean);
  const update = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });
  const reset = () => setFilters(defaults);
  const yearsAvailable = [...new Set(records.map(r => r.year))].reverse().map(String);

  return (
    <main id="main-content" className="content-container page-content history">
      <header className="history-heading history-intro">
        <div>
          <h1 className="reveal-text">Competitive history.</h1>
          <p>{years[0]}–{years.at(-1)} · {yearsAvailable.length} active years · {teams.length} CTFtime teams</p>
        </div>
        <nav aria-label="Competition sections"><a href="#honors">Hall of fame ↓</a><a href="#archive">Browse archive ↓</a></nav>
      </header>
      <div className="history-tools history-filters" role="group" aria-label="Dashboard filters">
        <div className="history-switch">
          {["All", ...formats.slice(0,2)].map(label => {
            const format = label === "All" ? "" : label;
            return <button key={label} type="button" aria-pressed={filters.format === format}
              onClick={() => update({ format, team: "" })}>{label}</button>;
          })}
        </div>
        <Pick label="Year" choices={yearsAvailable} placeholder="All years" value={filters.year} onChange={year => update({ year, month: "" })} />
        <Pick label="Category" choices={categories} placeholder="All categories" value={filters.category} onChange={category => update({ category })} />
        <Pick label="Team" choices={teams} placeholder="All teams" value={filters.team} onChange={team => update({ team, format: "" })} />
        <button className="history-clear" type="button" disabled={!active} onClick={reset}>↺ Reset</button>
        {filters.month && <button className="history-chip" type="button" onClick={() => update({month: ""})}>{months[+filters.month - 1] ?? "Undated"} ×</button>}
        {filters.country && <button className="history-chip" type="button" onClick={() => update({country: ""})}>{countryName(filters.country)} ×</button>}
      </div>
      <dl className="history-stats" aria-live="polite">
        {([["Results", s.total], ["Top 5%", s.top5], ["Top 1%", s.top1], ["Podiums", s.podiums], ["Wins", s.wins]] as const).map(([title,value]) => (
          <div key={title}><dt>{title}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      {rows.length ? (
        <>
          <Performance rows={rows} year={filters.year} />
          <div className="history-grid">
            <Calendar rows={select(records, { ...filters, year: "", month: "" })} filters={filters} update={update} />
            <Geography rows={select(records, { ...filters, country: "" })} country={filters.country} update={update} />
            <Distribution rows={rows} />
            <Comparison rows={select(records, { ...filters, format: "" })} />
          </div>
          <TeamHistory rows={records} filters={filters} update={update} />
        </>
      ) : <div className="history-empty">No results match these filters. <button onClick={reset}>Clear filters</button></div>}
      <Method />
      <Highlights />
      <Archive key={JSON.stringify(filters)} rows={rows} filtered={active} />
      <a href="#main-content" className="history-top">Back to dashboard ↑</a>
    </main>
  );
}
