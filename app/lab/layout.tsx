import type { ReactNode } from "react";
import { LabNav } from "./LabNav";
import { Wave } from "./Wave";
import "./lab.css";

export default function LabLayout({ children }: { children: ReactNode }) {
  return (
    <main className="lab content-container" id="main-content">
      <header className="lab-header">
        <h1>Research lab.</h1>
        <Wave />
      </header>
      <LabNav />
      {children}
    </main>
  );
}
