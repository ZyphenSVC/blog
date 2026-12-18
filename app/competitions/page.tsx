import type { Metadata } from "next";
import { Dashboard } from "./Dashboard";
import "./history.css";

export const metadata: Metadata = {
  title: "Competitive history",
  description: "Explore my CTF results, individual performances, team history and selected competition write-ups since 2018.",
  alternates: { canonical: "/competitions" },
};

export default function CompetitionPage() {
  return <Dashboard />;
}
