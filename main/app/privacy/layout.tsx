import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How ILK Technology collects, uses and protects your personal data when you use our website or contact us about commercial refrigeration.",
  alternates: { canonical: "https://ilktechnology.com/privacy" },
  robots: { index: true, follow: true },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
