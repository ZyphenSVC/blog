import type { Metadata } from "next";
import { Inference } from "./Inference";

export const metadata: Metadata = {
  title: "Lab · Encrypted inference",
  description: "Explore how CKKS scale and distance from a decision boundary affect encrypted predictions in my OpenFHE benchmark.",
};

export default function LabPage() {
  return <Inference />;
}
