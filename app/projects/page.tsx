import Link from "next/link";

const projects = [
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
    title: "SecureOps",
    type: "Backend / Application Security",
    status: "Proof of Concept",
    description:
      "A Dockerized Go/PostgreSQL backend for a secure internal operations platform, implementing JWT authentication, bcrypt password hashing, RBAC permission checks, protected admin APIs, database migrations, and audit logging.",
    stack: ["Go", "PostgreSQL", "Docker Compose", "JWT", "bcrypt", "RBAC"],
    href: "https://github.com/ZyphenSVC/SecureOps",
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
  {
    title: "EulerNav",
    type: "Algorithms / Java",
    status: "Archived",
    description:
      "A Java app for planning walks on street maps. It uses Dijkstra’s algorithm to find shortest paths and Eulerian circuits to model loops that cover each street segment once.",
    stack: ["Java", "Graph Theory", "Dijkstra", "Eulerian Circuits", "OpenStreetMap"],
    href: "/blog/2022/04/24/applied-combinatorics/10/26",
    linkLabel: "Read project notes",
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
            <Link href={project.href} className="card-link">{project.linkLabel ?? "View project"} →</Link>
          </article>
        ))}
      </div>
    </main>
  );
}
