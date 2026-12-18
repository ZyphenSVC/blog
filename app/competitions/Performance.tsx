import { useState } from "react";
import { dateLabel, median, ordinal, ranked, top, years, type Ranked, type Result } from "./data";

const yAxis = [1, 5, 10, 25, 50, 100];
const sizeTicks = [10, 100, 1000, 10000, 100000];
const position = (value: number) => Number(value.toFixed(2));
const y = (percent: number) => position(Math.sqrt(percent) * 10);
const fieldX = (size: number) => position(2 + (Math.log10(size) - 1) * 24);

function pointPositions(rows: Ranked[], seasons: number[], bySize: boolean) {
  const groups = new Map(seasons.map(year => [year, rows.filter(r => r.year === year)]));
  return rows.map(r => {
    const season = groups.get(r.year)!;
    // The annual bands show an ordering, never a synthetic day for undated results.
    const within = (season.indexOf(r) + 1) / (season.length + 1);
    const x = bySize ? fieldX(r.fieldSize) : position(100 * (seasons.indexOf(r.year) + within) / seasons.length);
    return { r, x, y: y(r.percent) };
  });
}

function RollingMedian({ points }: { points: ReturnType<typeof pointPositions> }) {
  const dated = points.filter(p => p.r.date);
  const line = dated.slice(4).map((p, i) => {
    const percent = median(dated.slice(i, i + 5).map(item => item.r.percent))!;
    const gap = !i || p.r.year - dated[i + 3].r.year > 1;
    return `${gap ? "M" : "L"}${p.x} ${y(percent)}`;
  });
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="history-median">
      <path fill="none" d={line.join(" ")} stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Place({ row }: { row: Result }) {
  const place = typeof row.placement === "number" ? ordinal(row.placement) : row.placement;
  const field = row.fieldSize ? ` / ${row.fieldSize.toLocaleString("en-US")}` : "";
  return (
    <div className="history-place">
      {row.regionalPlacement ? (
        <><b>{ordinal(row.regionalPlacement)} in {row.region}</b><small>{place}{field} overall</small></>
      ) : (
        <><b>{place}</b><span>{field}{row.region && ` in ${row.region}`}</span></>
      )}
    </div>
  );
}

export function ResultLinks({ row }: { row: Result }) {
  return (
    <div className="history-sources">
      {row.article && <a href={row.article}>Write-up →</a>}
      {row.url && <a href={row.url} aria-label={`CTFtime for ${row.name}`}>{row.source === "ctftime" ? "Standings" : "Event"} ↗</a>}
      {row.source === "cv" && <a href="/media/cv.pdf">CV ↗</a>}
      {row.source === "archive" && <span>Archive</span>}
    </div>
  );
}

export function Performance({ rows, year }: { rows: Result[]; year: string }) {
  const [bySize, setBySize] = useState(false);
  const [trend, setTrend] = useState(false);
  const [selection, setSelection] = useState("2026|CSAW CTF Qualification Round 2026");
  const results = rows.filter(ranked);
  const dated = results.filter(r => r.date).length;
  const seasons = year ? [Number(year)] : years;
  const points = pointPositions(results, seasons, bySize);
  const index = Math.max(0, results.findIndex(r => r.key === selection));
  const chosen = results[index];
  const ticks = bySize ? sizeTicks : seasons;

  function move(delta: number, focus = false) {
    const i = (index + delta + results.length) % results.length;
    setSelection(results[i].key);
    if (focus) document.getElementById(`mark-${i}`)?.focus({ preventScroll: true });
  }

  return (
    <section className="history-card history-performance" aria-labelledby="performance-heading">
      <div className="history-heading">
        <h2 id="performance-heading">Placement by {bySize ? "field size" : "year"}</h2>
        <div className="history-switch" role="group" aria-label="Horizontal axis">
          <button type="button" aria-pressed={!bySize} onClick={() => setBySize(false)}>Year</button>
          <button type="button" aria-pressed={bySize} onClick={() => setBySize(true)}>Field size</button>
        </div>
      </div>
      {chosen ? (
        <div className="history-performance-layout">
          <div className="history-chart">
            <div className="history-legend">
              <span><i />Individual</span><span><i />Team</span><span><i />Podium</span>
              {!bySize && dated >= 5 && <label><input type="checkbox" checked={trend} onChange={e => setTrend(e.target.checked)} />5-event median</label>}
            </div>
            <div className="history-plot" role="group" aria-label="Placements, best at the top. Use the arrow keys to move between results.">
              {yAxis.map(n => (
                <div key={n} aria-hidden="true" className="history-gridline" style={{ top: y(n) + "%" }}><span>{n}%</span></div>
              ))}
              {ticks.map((n, i) => (
                <span key={n} aria-hidden="true" className="history-tick" style={{ left: (bySize ? fieldX(n) : position(100 * (i + .5) / seasons.length)) + "%" }}>
                  {bySize && n >= 1000 ? n / 1000 + "k" : n}
                </span>
              ))}
              {!bySize && trend && dated >= 5 && <RollingMedian points={points} />}
              <div className="history-guide" style={{ left: points[index].x + "%" }} />
              {points.map(({ r, x, y }, i) => (
                <button id={`mark-${i}`} key={r.key} type="button" className="history-mark"
                  data-format={r.podium ? "Podium" : r.format} aria-pressed={chosen.key === r.key}
                  aria-label={`${r.name}, ${ordinal(r.placement)} of ${r.fieldSize}, ${top(r.percent)}`}
                  style={{ left: x + "%", top: y + "%", width: position(4 + 2 * Math.log10(r.fieldSize)) }}
                  tabIndex={chosen === r ? 0 : -1}
                  onMouseEnter={() => setSelection(r.key)} onClick={e => {
                    const href = r.article ?? r.url;
                    if (href && (e.detail === 0 || window.matchMedia("(hover: hover)").matches)) {
                      window.open(href, "_blank", "noopener,noreferrer");
                    }
                    setSelection(r.key);
                  }}
                  onFocus={() => setSelection(r.key)}
                  onKeyDown={e => {
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                      e.preventDefault();
                      move(e.key === "ArrowRight" ? 1 : -1, true);
                    }
                  }} />
              ))}
            </div>
          </div>
          <div className="history-selected">
            <div className="history-arrows">
              <time dateTime={chosen.date ?? String(chosen.year)}>{dateLabel(chosen)}</time>
              <button type="button" aria-label="Previous result" disabled={results.length < 2} onClick={() => move(-1)}>←</button>
              <button type="button" aria-label="Next result" disabled={results.length < 2} onClick={() => move(1)}>→</button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <h3>{chosen.name}</h3>
              <p>{chosen.format === "Individual" ? "Individual" : chosen.team ?? chosen.category}</p>
              <Place row={chosen} />
              <strong>{top(chosen.percent)}</strong>
              <ResultLinks row={chosen} />
            </div>
          </div>
        </div>
      ) : <p className="history-empty">These results lack an exact rank or field size. They still appear in the archive.</p>}
      {chosen && <p className="history-caption">Showing {results.length} of {rows.length} results with known fields. Higher is better. The scale expands the top ranks.
        {bySize ? " Field size uses a logarithmic scale." : " Larger dots mean larger fields. Undated results follow dated ones within each year."}
        {!bySize && trend && dated >= 5 && " The line uses the last five dated results."}</p>}
    </section>
  );
}
