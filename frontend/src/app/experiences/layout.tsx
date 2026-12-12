import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Experiences",
  description:
    "Discover authentic local experiences, hidden destinations, and cultural highlights across Sri Lanka and the Maldives curated by Nomadic Ventures.",
  alternates: { canonical: "/experiences" },
};

export default function ExperiencesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
