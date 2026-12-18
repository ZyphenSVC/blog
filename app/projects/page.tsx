import Link from "next/link";

const projects = [
  {
    title: "SecureOps",
    type: "Backend / Application Security",
    status: "Proof of concept",
    description:
      "Follow a request through a Go API. Change the caller’s roles to see how PostgreSQL permissions control access to user records and audit logs.",
    stack: ["Go", "PostgreSQL", "Docker Compose", "JWT", "RBAC"],
    href: "/lab/secureops",
    linkLabel: "Trace a request",
    source: "https://github.com/ZyphenSVC/SecureOps",
  },
  {
    title: "EulerNav",
    type: "Algorithms / Maps",
    status: "Interactive demo",
    description:
      "Plan a walk through downtown Athens using OpenStreetMap data. This browser version of my Java project compares shortest paths with loops that never retrace a street segment.",
    stack: ["Java", "TypeScript", "Graph theory", "OpenStreetMap"],
    href: "/lab/eulernav",
    linkLabel: "Try EulerNav",
  },
  {
    title: "CKKS Inference Benchmark",
    type: "Applied Cryptography",
    status: "Published results",
    description:
      "Compare encrypted predictions with plaintext predictions for the same classifier. Explore the effects of precision, input distance and circuit depth across 15,360 measured scores.",
    stack: ["OpenFHE", "CKKS", "Encrypted inference"],
    href: "/lab",
    linkLabel: "Explore the benchmark",
  },
  {
    title: "Bootable x86 Kernel",
    type: "Operating Systems",
    status: "Learning project",
    description:
      "Follow my first 32-bit kernel from a bootable ISO to its first line of text. Step through the GRUB handoff, inspect the memory layout and try a VGA write.",
    stack: ["C++", "x86 assembly", "GRUB", "QEMU"],
    href: "/lab/kernel",
    linkLabel: "Step through boot",
  },
  {
    title: "MurderKernel Labs",
    type: "Independent Research",
    status: "Active",
    description:
      "I founded MurderKernel Labs to explore the mathematics of secure computation, from cryptographic protocols to the systems that implement them.",
    stack: ["Cryptography", "Computational Privacy", "Systems Security"],
    href: "https://murderkernel.com/",
  },
  {
    title: "ZyphenSVC Blog Platform",
    type: "Full-Stack / Web Infrastructure",
    status: "Active",
    description:
      "A static-first technical publication platform built with Next.js and Cloudflare Pages for research writing, math notes, projects, and personal technical documentation.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Cloudflare Pages"],
    href: "/blog",
  },
  {
    title: "Orchard",
    type: "Systems / Music Client",
    status: "In Development",
    description:
      "An experimental Apple Music client alternative exploring Rust-backed architecture, Linux-friendly workflows, and full-stack product design.",
    stack: ["Rust", "Next.js", "Tauri", "Apple Music API"],
    href: "https://github.com/ZyphenSVC/Orchard",
  },
  {
    title: "Satellite Imaging ML/CV Pipelines",
    type: "Research Engineering",
    status: "Research",
    description:
      "Machine learning and computer vision pipeline work for satellite imaging systems, including NeRF-oriented experimentation and heterogeneous GPU/CPU environments.",
    stack: ["Python", "PyTorch", "OpenCV", "NeRF", "GPU Systems"],
    href: "https://smallsat.uga.edu",
  },
  {
    title: "Selenium Operations Automation",
    type: "Automation / Backend Tooling",
    status: "Deployed",
    description:
      "An automation workflow that executed 40,000+ system tasks, eliminated a six-month operational backlog, and improved reporting reliability.",
    stack: ["Python", "Selenium", "Automation", "Secure Design"],
    href: "https://tps.uga.edu/",
  },
  {
    title: "ECC & Cryptography Implementations",
    type: "Cryptography / Research",
    status: "Ongoing",
    description:
      "Implementation-focused studies of elliptic curve cryptography, discrete logarithms, post-quantum systems, and vulnerabilities in cryptographic proposals.",
    stack: ["Python", "SageMath", "ECC", "PQC", "Cryptography"],
    href: "/research",
  },
];

export default function ProjectsPage() {
  return (
    <main id="main-content" className="content-container page-content">
      <header className="page-heading">
        <h1 className="reveal-text">Things I’m building.</h1>
        <p>A collection of engineering projects, research systems, automation workflows, cryptography implementations, and full-stack software work.</p>
      </header>
      <div className="card-grid">
        {projects.map((project) => (
          <article key={project.title} className="surface-card detail-card">
            <div className="card-meta"><span>{project.type}</span><span>{project.status}</span></div>
            <h2>{project.title}</h2>
            <p>{project.description}</p>
            <div className="tags">{project.stack.map((item) => <span key={item}>#{item.toLowerCase().replaceAll(" ", "-")}</span>)}</div>
            <div className="flex flex-wrap gap-x-6">
              <Link href={project.href} className="card-link">{project.linkLabel ?? "View project"} →</Link>
              {project.source && <a className="card-link" href={project.source}>Source ↗</a>}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
