import { useState } from "react";
import { ctftimeTeams } from "@/lib/competitions";
import { bucketNames, buckets, countryName, months, select, stats, teams, top, years, type Filters, type Result } from "./data";
import world from "./world.json";

export type Update = (patch: Partial<Filters>) => void;

export function Calendar({ rows, filters, update }: { rows: Result[]; filters: Filters; update: Update }) {
  const [hint, setHint] = useState("");
  const cells = years.map(year => Array.from({ length: 13 }, (_, i) =>
    rows.filter(r => r.year === year && r.month === (i + 1) % 13).length));
  const unknown = rows.filter(r => !r.date).length;
  return (
    <section className="history-card history-calendar">
      <h2>Competition activity</h2>
      <p className="history-caption">{rows.length - unknown} dated starts · {unknown} with only a year</p>
      <div className="history-months" onMouseLeave={() => setHint("")} onBlur={() => setHint("")}>
        <span />
        {[...months, "?"].map(m => <span key={m}>{m[0]}</span>)}
        {years.map((year, k) => (
          <div className="history-month-row" key={year} data-selected={String(year) === filters.year}>
            <span>{year}</span>
            {cells[k].map((count, i) => {
              const month = String((i + 1) % 13);
              const active = filters.year === String(year) && filters.month === month;
              const label = `${months[i] ?? "Undated"} ${year} · ${count} ${count === 1 ? "result" : "results"}`;
              return (
                <button type="button" key={i} data-level={Math.min(count, 5)} disabled={!count} aria-label={label}
                  aria-pressed={active} title={label} onMouseEnter={() => setHint(label)} onFocus={() => setHint(label)}
                  onClick={() => update(active ? { year: "", month: "" } : { year: String(year), month })}>
                  {count > 0 && <span>{count}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {filters.month ? <p className="history-caption"><a href="#archive">View {months[Number(filters.month) - 1] || "undated"} {filters.year} results ↓</a>
        {" · "}<button type="button" onClick={() => update({ year: "", month: "" })}>Clear month</button></p>
        : <p className="history-caption">{hint || "Select a month to filter. The ? column holds undated entries."}</p>}
    </section>
  );
}

export function Geography({ rows, country, update }: { rows: Result[]; country: string; update: Update }) {
  const [hover, setHover] = useState("");
  const counts = new Map<string, number>();
  for (const r of rows) if (r.country) counts.set(r.country, (counts.get(r.country) ?? 0) + 1);
  const leaders = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const focus = hover && counts.has(hover) ? hover : country || leaders[0]?.[0];
  const sum = rows.filter(r => r.country).length;
  const choose = (code: string) => update({ country: code === country ? "" : code });
  return (
    <section className="history-card history-geo">
      <div className="history-heading">
        <h2>CTF organizers</h2>
        <select aria-label="Organizer country" value={country} onChange={e => choose(e.target.value)}>
          <option value="">All countries</option>
          {leaders.map(([code, n]) => <option key={code} value={code}>{countryName(code)} ({n})</option>)}
        </select>
      </div>
      <p className="history-caption">{sum} of {rows.length} results mapped · {counts.size} {counts.size === 1 ? "country" : "countries"}</p>
      {/* Simplified Natural Earth 1:110m country boundaries, equirectangular projection. */}
      <svg viewBox="0 0 720 290" role="img" aria-label="CTF organizer locations. The country selector provides the same filters." onMouseLeave={() => setHover("")}>
        {world.map(({ code, d }, i) => {
          const n = counts.get(code);
          return <path key={i} d={d} data-count={!n ? 0 : n >= 10 ? 4 : n >= 5 ? 3 : n >= 2 ? 2 : 1}
            data-selected={code === focus} onMouseEnter={() => setHover(n ? code : "")}
            onClick={n ? () => choose(code) : undefined}>
            {n && <title>{`${countryName(code)} · ${n}`}</title>}
          </path>;
        })}
      </svg>
      <div className="history-geo-detail">
        {focus ? <b>{countryName(focus)} · {counts.get(focus)}</b> : <span>No country listed</span>}
        <span>1 <i /><i /><i /><i /> 10+</span>
      </div>
      <p className="history-caption">Locations come from organizer profiles. Online events are included. This map does not track travel.
        {country && <> <a href="#archive">View {countryName(country)} results ↓</a></>}</p>
    </section>
  );
}

export function Distribution({ rows }: { rows: Result[] }) {
  const counts = buckets(rows);
  const total = counts.reduce((a,b) => a+b,0);
  return (
    <section className="history-card history-distribution">
      <h2>Placement distribution</h2>
      <p className="history-caption">Each of the {total} comparable results appears once.</p>
      <dl>
        {counts.map((n, i) => (
          <div key={bucketNames[i]}>
            <dt>{bucketNames[i]}</dt>
            <dd><span style={{ width: Number((n / Math.max(...counts, 1) * 100).toFixed(2)) + "%" }} />{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Comparison({ rows }: { rows: Result[] }) {
  const groups = ["Individual", "Team"].map(label => stats(rows.filter(r => r.format === label)));
  const unknown = rows.length - groups[0].total - groups[1].total;
  return (
    <section className="history-card history-compare">
      <h2>Individual vs. team</h2>
      <p className="history-caption">Both formats under the same event filters.</p>
      <table>
        <thead><tr><th scope="col">Record</th><th scope="col">Individual</th><th scope="col">Team</th></tr></thead>
        <tbody>
          {["Results","Known fields","Top 5%","Podiums","Median"].map((label, i) => (
            <tr key={label}><th scope="row">{label}</th>
              {groups.map((s, j) => <td key={j}>{[s.total,s.known,s.top5,s.podiums,top(s.median)][i]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="history-caption">Medians use known fields. {unknown > 0 && `${unknown} results have no recorded format.`}</p>
    </section>
  );
}

export function TeamHistory({ rows, filters, update }: { rows: Result[]; filters: Filters; update: Update }) {
  const context = select(rows, { ...filters, format: "", team: "" });
  return (
    <section className="history-card history-teams">
      <h2>Team history</h2>
      <p className="history-caption">Choose a roster to filter the dashboard. Counts refer to team standings. Solo entries are separate.</p>
      <div className="history-team-row history-team-head">
        <span>Team</span><div>{years.map(y => <span key={y}>{String(y).slice(-2)}</span>)}</div>
        <span>Results</span><span>Top 5%</span><span>Median</span><span>Profile</span>
      </div>
      {teams.map(name => {
        const teamRows = context.filter(r => r.group === name);
        const s = stats(teamRows);
        return (
          <div className="history-team-row" key={name}>
            <button type="button" aria-pressed={filters.team === name}
              disabled={!s.total && name !== filters.team}
              onClick={() => update({ team: name === filters.team ? "" : name, format: "" })}>{name}</button>
            <div>{years.map(y => {
              const count = teamRows.filter(r => r.year === y).length;
              return <span key={y} title={`${y} · ${count} results`} data-year={String(y).slice(-2)} data-active={count > 0}>{count || "·"}</span>;
            })}</div>
            <span>{s.total}</span><span>{s.top5}</span><span>{top(s.median)}</span>
            <a href={ctftimeTeams[name]} aria-label={`${name} on CTFtime`}>CTFtime ↗</a>
          </div>
        );
      })}
      {filters.team && <p className="history-caption"><a href="#archive">View {filters.team} results ↓</a></p>}
    </section>
  );
}
