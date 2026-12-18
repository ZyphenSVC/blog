import Link from "next/link";
import { competitions, ctftimeTeams, type Competition } from "@/lib/competitions";
import { Icon } from "@/app/components/Icon";
import { Reveal } from "@/app/components/Reveal";

const byName = [...competitions].sort((a, b) => a.name.localeCompare(b.name, "en"));
const years = [...new Set(competitions.map((event) => event.year))].sort((a, b) => b - a);

function topPercent({ placement, fieldSize }: Competition) {
  if (typeof placement !== "number" || !fieldSize) return null;
  const percent = 100 * placement / fieldSize;
  return percent <= 5 ? percent : null;
}

const sections = years.map((year) => {
  const highlights: Competition[] = [];
  const remaining: Competition[] = [];
  for (const event of byName) {
    if (event.year !== year) continue;
    const podium = typeof event.placement === "number" && event.placement <= 3;
    if (topPercent(event) !== null || podium || event.featured) highlights.push(event);
    else remaining.push(event);
  }
  return { year, highlights, remaining };
});
const highlightCount = sections.reduce((sum, section) => sum + section.highlights.length, 0);
const topFiveCount = competitions.filter((event) => topPercent(event) !== null).length;

function ordinal(rank: number) {
  const suffix = rank % 100 >= 11 && rank % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[rank % 10] ?? "th");
  return `${rank.toLocaleString("en-US")}${suffix}`;
}

function CompetitionList({ events }: { events: Competition[] }) {
  return (
    <ul className="competition-list">
      {events.map((event) => {
        const percent = topPercent(event);
        const placement = typeof event.placement === "number" ? ordinal(event.placement) : event.placement;
        const field = event.fieldSize ? `/ ${event.fieldSize.toLocaleString("en-US")}` : "";
        const regional = event.regionalPlacement && event.region
          ? `${ordinal(event.regionalPlacement)} in ${event.region}`
          : null;
        const detail = [event.team, event.detail || event.category];
        if (percent !== null) detail.push(`Top ${percent.toFixed(2)}%`);
        return (
          <li key={event.name} className="competition-event">
            <div className="competition-info">
              <span className="competition-name">{event.name}</span>
              <span className="competition-detail">{detail.filter(Boolean).join(" · ")}</span>
            </div>
            <div className="competition-result">
              <span className="competition-place">{regional ?? placement}</span>
              {regional ? (
                <span className="competition-field">{placement} {field} overall</span>
              ) : (
                <>
                  {field && <span className="competition-field">{field}</span>}
                  {event.region && <span className="competition-field">{event.region}</span>}
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CompetitiveHistory() {
  return (
    <section className="portfolio-section" id="competitions" aria-labelledby="competitions-title">
      <Reveal>
        <div className="section-heading">
          <h2 id="competitions-title" className="section-title"><Icon name="trophy" />Competitive history</h2>
          <span className="section-count">{topFiveCount} in the top 5% · {highlightCount - topFiveCount} other highlights · {competitions.length} results · {years.at(-1)}–{years[0]}</span>
          <Link href="/competitions">Explore statistics →</Link>
        </div>
        <div className="competition-links">
          <nav aria-label="Competition years">
            {years.map((year) => <a key={year} href={`#competitions-${year}`}>{year}</a>)}
          </nav>
          <div>
            <span>Teams on CTFtime</span>
            {Object.entries(ctftimeTeams).map(([team, url]) => <a key={team} href={url}>{team}</a>)}
          </div>
        </div>
      </Reveal>
      <div className="competition-years">
        {sections.map(({ year, highlights, remaining }) => (
          <Reveal key={year}>
            <section className="competition-year" aria-labelledby={`competitions-${year}`}>
              <h3 id={`competitions-${year}`}>{year}</h3>
              {highlights.length > 0 && <CompetitionList events={highlights} />}
              {remaining.length > 0 && (
                <details className="competition-disclosure">
                  <summary>
                    <span>
                      <span className="when-closed">Show</span><span className="when-open">Hide</span>
                      {" "}{remaining.length}{highlights.length > 0 ? " more" : ""} {remaining.length === 1 ? "result" : "results"}
                      <span className="sr-only"> from {year}</span>
                    </span>
                  </summary>
                  <CompetitionList events={remaining} />
                </details>
              )}
            </section>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
