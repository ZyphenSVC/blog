import { headers } from "next/headers";
import Link from "next/link"
import Image from "next/image"
import { ExperienceSection } from "@/app/components/ExperienceSection"
import { PostSection } from "@/app/components/PostSection"
import { CompetitiveHistory } from "@/app/components/CompetitiveHistorySection"
import { getWritingFeed } from "@/lib/feed"
import { Icon } from "@/app/components/Icon"
import { AcademicTalks, ServiceSection, SkillsSection, CourseworkSection } from "@/app/components/CvSections"
import { hackPackVP, researchExperience, workExperience, teachingExperience } from "@/lib/cv"

// Run during HTML parsing so an ordinary reload never paints the curtain.
// The flag belongs to this page instance and disappears on client navigation.
const entranceScript = `
  {
    const navigation = performance.getEntriesByType('navigation')[0];
    const hardReload = navigation?.type === 'reload' &&
      navigation.serverTiming?.some(metric => metric.name === 'portfolio-hard-reload');
    if (navigation?.type === 'navigate' || hardReload) {
      document.currentScript?.parentElement?.setAttribute('data-play-entrance', '');
    }
  }
`;

export default async function Home() {

  const nonce = (await headers()).get("x-portfolio-nonce") ?? undefined;
  const posts = await getWritingFeed();
  const recentPosts = posts.slice(0, 2).map((post) => ({
    date: post.date,
    type: post.type ?? post.tags?.[0] ?? "Writing",
    title: post.title,
    description: post.description,
    tags: post.tags ?? [],
    href: post.href,
  }));

  return (
    <main id="main-content">
      <section className="intro content-container" aria-labelledby="intro-title" suppressHydrationWarning>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: entranceScript }} />
        <div className="home-entrance" aria-hidden="true">
          <span className="intro-lockup"><span className="intro-handle">zyphensvc</span></span>
        </div>
        <div className="intro-grid">
          <div className="intro-copy fade-in">
            <p className="intro-role">Security researcher</p>
            <h1 id="intro-title" className="reveal-text">Sriaditya Vedantam</h1>
            <p>I write about research, build software, and study cryptography at the University of Georgia.</p>
            <p>Interested in full homomorphic encryption, privacy preserving machine learning, and post-quantum cryptography.</p>
            <div className="intro-links">
              <Link href="/media/resume.pdf"><Icon name="download" />Resume</Link>
              <Link href="/media/cv.pdf"><Icon name="document" />Curriculum Vitae</Link>
              <Link href="/contact"><Icon name="mail" />Get in touch</Link>
              <a href="#competitions"><Icon name="trophy" />Competitions</a>
            </div>
          </div>
          <Image
            src="/media/optimized/face.webp"
            alt="Sriaditya Vedantam"
            width={270}
            height={270}
            priority
            className="portrait fade-in"
          />
        </div>
      </section>
      <div className="content-container">
        {recentPosts.length > 0 && (
          <PostSection
            titleTop="Recent"
            titleBottom="writing"
            href="/blog"
            linkLabel="All posts"
            items={recentPosts}
          />
        )}
        <nav className="profile-jumps" aria-label="Profile sections">
          {[
            ["education", "Education"], ["research", "Research"], ["talks", "Talks"],
            ["leadership", "Leadership"], ["service", "Service"],
            ["certifications", "Certifications"], ["work", "Work"], ["teaching", "Teaching"],
            ["skills", "Skills"], ["coursework", "Coursework"], ["awards", "Awards"], ["competitions", "Competitions"],
          ].map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
          <ExperienceSection
            titleTop="Education"
            id="education"
            icon="education"
            columns={3}
            titleBottom="Background"
            items={[
	      {
                org: "University of Georgia",
                role: "M.S. Cybersecurity and Privacy (Thesis)",
                date: "Expected May 2028",
                location: "Athens, GA",
                description:
                  "Emphasis on cryptography: Homomorphic Encryption and Privacy Preserving Machine Learning.",
                tags: [
                  "#cryptography",
		  "#privacy-preserving",
		  "#machine-learning"
                ],
              },
              {
                org: "University of Georgia",
                role: "B.S. Computer Science",
                date: "May 2026",
                location: "Athens, GA",
                description:
                  "Graduated with Bachelor of Science in Computer Science with academic focus" +
                  " areas across theoretical computer science, cybersecurity, and" +
                  " systems-oriented computing.",
                tags: [
                  "#computer-science",
                  "#theoretical-cs",
                  "#cybersecurity",
                ],
              },
              {
                org: "University of Georgia",
                role: "B.S. Mathematics",
                date: "May 2026",
                location: "Athens, GA",
                description:
                  "Graduated with a Bachelor of Science in" +
                  " Mathematics, with academic focus areas across pure mathematics, algebraic" +
                  " geometry, and cryptography",
                tags: [
                  "#mathematics",
                  "#algebra",
                  "#geometry",
                  "#cryptography",
                  "#pure-math",
                ],
              },
            ]}
          />


          <ExperienceSection
            titleTop="Research"
            id="research"
            icon="research"
            titleBottom="Experience"
            href="/research"
            linkLabel="View Research"
            items={researchExperience}
          />

        <AcademicTalks />

          <ExperienceSection
            titleTop="Leadership"
            id="leadership"
            icon="users"
            titleBottom="Experience"
            items={[
              {
                org: hackPackVP.organization,
                image: { src: "/media/hack-pack.webp", alt: "", width: 256, height: 256 },
                role: hackPackVP.role,
                date: hackPackVP.date,
                href: hackPackVP.href,
                location: "University of Georgia",
                description: "I joined The Hack Pack’s Red Team in fall 2023 and became vice president in November 2026.",
                tags: ["#cybersecurity", "#leadership"],
              },
              {
                org: "MurderKernel Labs",
                image: { src: "/media/murderkernel.webp", alt: "", width: 256, height: 256 },
                role: "Founder",
                date: "November 2026 — Present",
                href: "https://murderkernel.com/",
                location: "Independent research",
                description: "I founded MurderKernel Labs to explore cryptography, computational privacy, and low-level systems security.",
                tags: ["#cryptography", "#privacy", "#systems"],
              },
              {
                org: "Small Satellite Research Laboratory",
                image: { src: "/media/ssrl.webp", alt: "", width: 320, height: 144 },
                role: "Data Science Team Lead",
                date: "August 2024 — May 2026",
                location: "University of Georgia",
                description:
                  "Led a research engineering team of 12 members by defining technical milestones, coordinating cross-functional development, and translating research requirements into deployable ML/CV systems for satellite imaging work.",
                tags: ["#research-leadership", "#mlcv", "#team-lead", "#systems"],
              },
              {
                org: "Hats On Cybersecurity",
                role: "Founder & President",
                image: { src: "/media/classic/cyberdog.webp", alt: "Hats On Cybersecurity logo", width: 900, height: 885 },
                date: "Fall 2022 — Fall 2023",
                location: "University of Georgia",
                description:
                  "Founded and led a cybersecurity club teaching competition-based cybersecurity to students across experience levels. The club merged into The Hack Pack.",
                tags: ["#cybersecurity", "#leadership", "#education", "#ctf"],
              },
              {
                org: "Egg Heads Cyber Team",
                role: "Team Captain",
                image: { src: "/media/classic/cypatxiii.webp", alt: "Egg Heads CyberPatriot team", width: 900, height: 675 },
                date: "High School",
                location: "Georgia",
                description:
                  "Led cybersecurity competition teams through state and national events, including repeated first-place Georgia finishes in CyberPatriot competitions.",
                tags: ["#cyberpatriot", "#team-captain", "#competition", "#cybersecurity"],
              },
              {
                org: "ImaginaryCTF",
                role: "Board Member & Infrastructure Contributor",
                image: { src: "/media/classic/ictf.webp", alt: "ImaginaryCTF logo", width: 300, height: 300 },
                date: "Nov 2020 — May 2023",
                location: "International",
                description:
                  "Helped host international cybersecurity events, handled support and incidents, deployed new services, and contributed to uptime, stability, and challenge quality for a global CTF platform.",
                tags: ["#imaginaryctf", "#infrastructure", "#ctf", "#operations"],
              },
              {
                org: "CyberAvengers",
                role: "Vice President & Team Captain",
                image: { src: "/media/classic/cypatxiv.webp", alt: "CyberAvengers team", width: 900, height: 504 },
                date: "High School",
                location: "Georgia",
                description:
                  "Served in leadership roles across four years, organizing cybersecurity events, mentoring students, and leading workshops on competition-based cybersecurity.",
                tags: ["#mentorship", "#workshops", "#cybersecurity", "#leadership"],
              },
              {
                org: "Ducksociety / TeamlessCTF",
                role: "Competitive Team Member",
                image: { src: "/media/classic/ducks0ci3ty.webp", alt: "Ducksociety logo", width: 300, height: 300 },
                date: "2020 — 2022",
                location: "International",
                description:
                  "Participated with competitive CTF teams that placed highly in international events, contributing to cybersecurity problem-solving across cryptography, systems, and exploitation challenges.",
                tags: ["#ctf", "#ducksociety", "#teamlessctf", "#competition"],
              },
            ]}
          />

        <ServiceSection />

          <ExperienceSection
            titleTop="Certifications"
            id="certifications"
            icon="shield"
            titleBottom="& Professional Development"
            items={[
              {
                org: "Amazon Web Services",
                role: "AWS Solutions Architect — Associate",
                date: "In Progress",
                location: "Cloud Certification",
                description:
                  "Currently preparing for AWS Solutions Architect Associate certification with focus on cloud architecture, deployment models, networking, storage, security, and resilient system design.",
                tags: ["#aws", "#cloud-architecture", "#solutions-architect"],
              },
              {
                org: "Amazon Web Services",
                role: "AWS Security Specialty",
                date: "Planned",
                location: "Cloud Security",
                description:
                  "Planned certification path focused on cloud security architecture, identity and access management, logging, monitoring, encryption, and incident response.",
                tags: ["#aws", "#cloud-security", "#iam", "#security"],
              },
              {
                org: "MongoDB",
                role: "MongoDB Certifications",
                date: "Planned",
                location: "Database Systems",
                description:
                  "Planned certification path focused on document databases, schema design, indexing, aggregation, application integration, and production database practices.",
                tags: ["#mongodb", "#databases", "#backend", "#nosql"],
              },
              {
                org: "CompTIA",
                role: "Security+",
                date: "May 2021 — May 2024 · Expired",
                location: "Cybersecurity",
                description:
                  "Previously held Security+ certification, supporting foundational knowledge in cybersecurity, networking, risk, and secure systems practices.",
                tags: ["#security-plus", "#cybersecurity", "#networking"],
              },
              {
                org: "Microsoft",
                role: "MTA Software Development Associate",
                date: "April 2021",
                location: "Technical Foundations",
                description: "Earned the Microsoft Technology Associate credential in software development.",
                tags: ["#microsoft", "#software-development"],
              },
              {
                org: "Microsoft",
                role: "MTA Networking Associate",
                date: "November 2020",
                location: "Technical Foundations",
                description: "Earned the Microsoft Technology Associate credential in networking.",
                tags: ["#microsoft", "#networking"],
              },
            ]}
          />

          <ExperienceSection
            titleTop="Work"
            id="work"
            icon="briefcase"
            titleBottom="Experience"
            items={workExperience}
          />

          <ExperienceSection
            titleTop="Teaching"
            id="teaching"
            icon="book"
            titleBottom="Experience"
            items={teachingExperience}
          />

        <SkillsSection />
        <CourseworkSection />

          <ExperienceSection
            titleTop="Awards /"
            id="awards"
            icon="award"
            titleBottom="Honors"
            items={[
              {
                org: "CSAW CTF",
                href: "https://ctftime.org/event/3410/",
                role: "North American Finalist",
                date: "2026",
                location: "The Hack Pack",
                description:
                  "The Hack Pack placed 5th among 505 teams in the international qualification round. We finished 9th in North America and 17th overall in the finals.",
                tags: ["#cybersecurity", "#ctf", "#csaw"],
              },
              {
                org: "Kossack Exam",
                role: "Third Place Award",
                date: "2023",
                location: "University of Georgia",
                description:
                  "Placed third in a mathematics competition with roughly 50 participants.",
                tags: ["#mathematics", "#competition", "#award"],
              },
              {
                org: "CyberPatriot XII - XIV",
                role: "First Place Georgia",
                date: "2020 - 2022",
                location: "Georgia",
                description:
                  "Placed first in Georgia and in the national top 30 for three consecutive seasons in the Open Division’s Platinum tier.",
                tags: ["#cybersecurity", "#cyberpatriot", "#competition"],
              },
              {
                org: "National Cyber Scholarship Foundation",
                role: "National Cyber Scholar",
                date: "2021",
                location: "United States",
                description:
                  "Ranked 2nd in Georgia and 51st nationally among 3,277 qualifying competitors, earning a $3,000 scholarship.",
                tags: ["#cybersecurity", "#scholarship", "#national-cyber-scholar"],
              },
              {
                org: "FBLA National Leadership Conference",
                role: "National Finalist — Management Information Systems",
                date: "2021, 2022",
                location: "United States",
                description:
                  "Placed seventh nationally in 2021 and eighth nationally in 2022 while representing Georgia in Management Information Systems case study competitions.",
                tags: ["#mis", "#case-study", "#national-finalist"],
              },
              {
                org: "National Cyber League",
                role: "Three Consecutive Top 1% Finishes",
                date: "2020–2021",
                location: "Individual Competition",
                description:
                  "Placed 38th of 6,013 in Fall 2020, 29th of 4,180 in Spring 2021, and 48th of 6,481 in Fall 2021.",
                tags: ["#cybersecurity", "#ncl", "#individual"],
              },
            ]}
          />

        <CompetitiveHistory />
      </div>
    </main>
  );
}
