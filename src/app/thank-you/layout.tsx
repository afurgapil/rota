import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thank You | ROTA",
  description: "Thank you for your interest in ROTA",
};

export default function ThankYouLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

