import type { Metadata } from "next";
import { Playground } from "./Playground";

export const metadata: Metadata = {
  title: "Lab · Elliptic curve playground",
  description: "Pick points on an elliptic curve over a small prime field and follow the arithmetic behind point addition and scalar multiplication.",
};

export default function CurvePage() {
  return <Playground />;
}
