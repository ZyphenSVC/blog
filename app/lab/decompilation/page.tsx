import type { Metadata } from "next";
import { Explorer } from "./Explorer";

export const metadata: Metadata = {
  title: "Lab · Decompilation explorer",
  description: "Follow four small C functions through Clang, x86-64 assembly, and the Kuna decompiler with and without optimization.",
};

export default function DecompilationPage() {
  return <Explorer />;
}
