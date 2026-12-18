import type { Metadata } from "next";
import { EulerNav } from "./EulerNav";
import "./map.css";

export const metadata: Metadata = {
  title: "Lab · EulerNav",
  description: "Explore shortest paths, street closures and Eulerian circuits on an OpenStreetMap extract of downtown Athens, Georgia.",
};

export default function EulerNavPage() {
  return <EulerNav />;
}
