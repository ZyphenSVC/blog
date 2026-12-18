import { useState } from "react";
import { archiveDefaults, archiveRows, countryName, dateLabel, orders, ranks, stages, top, type Result } from "./data";
import { Place, ResultLinks } from "./Performance";

export function Pick({ label, value, choices, onChange, placeholder }: {
  label: string; value: string; choices: readonly string[]; onChange: (value: string) => void; placeholder?: string;
}) {
  return (
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
      {placeholder && <option value="">{placeholder}</option>}
      {choices.map(choice => <option key={choice}>{choice}</option>)}
    </select>
  );
}

function Entries({ rows }: { rows: Result[] }) {
  return (
    <ul className="history-entries">
      {rows.map(row => (
        <li key={row.key}>
          <div>
            <h4>{row.name}</h4>
            <p>{dateLabel(row)} · {row.team ?? row.category}{row.format === "Individual" && " · Individual"}</p>
            {row.detail && <p>{row.detail}</p>}
            {row.country && <a className="history-host" href={`https://ctftime.org/team/${row.organizer}`}>Organizer · {countryName(row.country)} ↗</a>}
          </div>
          <div data-podium={row.podium}>
            <Place row={row} />
            {row.percent !== null && <small>{top(row.percent)}</small>}
          </div>
          <ResultLinks row={row} />
        </li>
      ))}
    </ul>
  );
}

export function Archive({ rows, filtered }: { rows: Result[]; filtered: boolean }) {
  const initial = { ...archiveDefaults, rank: filtered ? "All results" : "Highlights" };
  const [options, setOptions] = useState(initial);
  function update(patch: Partial<typeof options>) {
    const showAll = options.rank === "Highlights" && (patch.search || patch.stage || patch.size);
    setOptions({ ...options, ...(showAll ? { rank: "All results" } : {}), ...patch });
  }
  const shown = archiveRows(rows, options);
  const grouped = options.order === "Newest" || options.order === "Oldest";
  const seasons = Array.from(new Set(shown.map(r => r.year)));
  return (
    <section className="history-section" id="archive">
      <div className="history-heading">
        <h2>Competition archive.</h2>
        <span aria-live="polite">{shown.length} of {rows.length} results</span>
      </div>
      <div className="history-tools">
        <input type="search" aria-label="Search results" placeholder="Search events or teams" value={options.search}
          onChange={e => update({ search: e.target.value })} />
        <Pick label="Placement filter" value={options.rank} choices={ranks} onChange={rank => update({ rank })} />
        <Pick label="Competition stage" value={options.stage} choices={stages} placeholder="All stages" onChange={stage => update({ stage })} />
        <select aria-label="Minimum field size" value={options.size} onChange={e => update({ size: e.target.value })}>
          <option value="">Any field size</option>
          {[50,100,500,1000,5000].map(n => <option value={n} key={n}>{n.toLocaleString("en-US")}+ entries</option>)}
        </select>
        <Pick label="Sort results" value={options.order} choices={orders} onChange={order => update({ order })} />
        <button type="button" className="history-clear" onClick={() => setOptions(initial)}>Reset</button>
      </div>
      {!shown.length ? <p className="history-empty">No results match these archive filters. Try a wider selection.</p> :
        grouped ? seasons.map(year => {
          const entries = shown.filter(r => r.year === year);
          return (
            <details className="history-year" key={year} open={options.rank === "Highlights" || !!options.search || seasons.length < 3 || year === seasons[0]}>
              <summary>{year} <span>{entries.length} {entries.length === 1 ? "result" : "results"}</span></summary>
              <Entries rows={entries} />
            </details>
          );
        }) : <Entries rows={shown} />}
    </section>
  );
}
