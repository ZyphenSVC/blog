import type { Metadata } from "next";
import { Kernel } from "./Kernel";
import "./kernel.css";

export const metadata: Metadata = {
  title: "Lab · Bootable x86 Kernel",
  description: "Step through my first 32-bit kernel boot, inspect its memory layout and put a character in VGA text memory.",
};

export default function KernelPage() {
  return <Kernel />;
}
