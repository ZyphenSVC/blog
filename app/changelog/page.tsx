import type { Metadata } from "next";
import changelog from "@/lib/generated-changelog.json";
import site from "@/package.json";
import "./changelog.css";

export const metadata: Metadata = {
  title: "Changelog",
  description: "The history of ZyphenSVC, from the original Gatsby blog to the research portfolio and interactive Lab.",
  alternates: { canonical: "/changelog" },
};

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
});

export default function ChangelogPage() {
  return (
    <main className="content-container page-content changelog" id="main-content">
      <header className="page-heading">
        <h1 className="reveal-text">Changelog.</h1>
        <div className="release-copy" dangerouslySetInnerHTML={{ __html: changelog.intro }} />
      </header>
      <ol className="release-list" aria-label="Site releases">
        {changelog.releases.map(release => (
          <li key={release.version} id={`v${release.version}`} aria-current={release.version === site.version ? "true" : undefined}>
            <div className="release-meta">
              <a href={`#v${release.version}`}>v{release.version}</a>
              <time dateTime={release.date}>{dateFormat.format(new Date(release.date))}</time>
            </div>
            <article>
              <h2>{release.title}</h2>
              {release.version === site.version && <span className="release-current">Current</span>}
              <div className="release-copy" dangerouslySetInnerHTML={{ __html: release.html }} />
            </article>
          </li>
        ))}
      </ol>
    </main>
  );
}
