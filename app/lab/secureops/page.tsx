import type { Metadata } from "next";
import { SecureOps } from "./SecureOps";
import "./secureops.css";

export const metadata: Metadata = {
  title: "Lab · SecureOps",
  description: "Trace a request through the Go and PostgreSQL authorization model behind SecureOps.",
};

export default function SecureOpsPage() {
  return <SecureOps />;
}
