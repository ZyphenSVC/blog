import type { Metadata } from "next";
import { Proof } from "./Proof";
import "./proof.css";

export const metadata: Metadata = {
  title: "Lab · Zero-knowledge playground",
  description: "Play the prover and the verifier in an interactive three-coloring protocol. Commit to a graph coloring, pick an edge, and check its openings.",
};

export default function ProofPage() {
  return <Proof />;
}
