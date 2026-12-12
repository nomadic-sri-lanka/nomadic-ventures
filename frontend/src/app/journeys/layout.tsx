import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journeys",
  description:
    "Explore bespoke tailor-made Sri Lanka tour packages crafted by Nomadic Ventures across cultural heritage, wildlife safaris, hill country, and golden beaches.",
  alternates: { canonical: "/journeys" },
};

export default function JourneysLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
