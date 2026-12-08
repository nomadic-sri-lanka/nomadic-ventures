import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Let's Connect",
  description:
    "Connect with Nomadic Ventures in Sri Lanka or our European representatives in Spain, Czech Republic and Slovakia to craft your bespoke Sri Lanka and Maldives journey.",
  alternates: { canonical: "/plan-trip" },
};

export default function LetsConnectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
