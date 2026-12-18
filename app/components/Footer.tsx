import Link from "next/link";
import { Icon } from "@/app/components/Icon";
import site from "@/package.json";

export default function Footer() {
  return (
    <footer className="site-footer site-container">
      <div className="footer-links">
        <a href="https://github.com/ZyphenSVC"><Icon name="github" />GitHub</a>
        <a href="https://linkedin.com/in/svedantam"><Icon name="linkedin" />LinkedIn</a>
        <a href="mailto:svedantam@zyphensvc.com"><Icon name="mail" />Email</a>
      </div>
      <div className="footer-meta">
        <p>© {new Date().getFullYear()} Sriaditya Vedantam <a href="https://github.com/ZyphenSVC/blog">Site source</a></p>
        <Link href="/changelog" className="footer-version" title="View changelog">
          <span className="sr-only">Site changelog, version </span>v{site.version}
        </Link>
      </div>
    </footer>
  );
}
