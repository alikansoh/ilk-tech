import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "The terms and conditions for using the ILK Technology website, the UK commercial refrigeration supplier.",
  alternates: { canonical: "https://ilktechnology.com/terms" },
  robots: { index: true, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
