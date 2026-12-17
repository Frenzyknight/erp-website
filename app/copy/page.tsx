import type { Metadata } from "next";
import { CopyDetails } from "./CopyDetails";

export const metadata: Metadata = {
  title: "Copy enquiry details",
  robots: { index: false, follow: false },
};

export default function CopyPage() {
  return <CopyDetails />;
}
