"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const experiments = [
  { href: "/lab", label: "Encrypted inference", text: "CKKS inference", short: "CKKS",
    icon: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" /></> },
  { href: "/lab/decompilation", label: "Decompilation explorer", text: "Decompilation", short: "Kuna",
    icon: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" /> },
  { href: "/lab/elliptic-curves", label: "Elliptic curve playground", text: "Elliptic curves", short: "Curves",
    icon: <><path d="M3 3v18h18M6 14c6-1 4-10 14-10M6 14c6 1 7 4 12 4" /><circle cx="12" cy="9" r="2" fill="currentColor" /></> },
  { href: "/lab/eulernav", label: "EulerNav", short: "EulerNav",
    icon: <><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6H17a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9.5"/></> },
  { href: "/lab/zk-playground", label: "ZK playground", short: "ZK",
    icon: <path d="M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6L12 2Zm-4 9 3 3 5-5" /> },
  { href: "/lab/secureops", label: "SecureOps", short: "SecureOps",
    icon: <><circle cx="8" cy="15" r="5"/><path d="m12 11 9-9m-5 5 3 3m-1-5 3 3M7 16h.01"/></> },
  { href: "/lab/kernel", label: "Bootable x86 kernel", text: "x86 kernel", short: "Kernel",
    icon: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M1 9h3m-3 6h3m16-6h3m-3 6h3M8 8h8v8H8z"/></> },
];

export function LabNav() {
  const path = usePathname();
  return (
    <nav className="lab-nav" aria-label="Experiments">
      {experiments.map(({ href, label, text, short, icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} aria-label={label} title={label} scroll={false}>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none"
            stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
          <span>{text ?? label}</span><span className="lab-short">{short}</span>
        </Link>
      ))}
    </nav>
  );
}
