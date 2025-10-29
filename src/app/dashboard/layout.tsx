import { redirect } from "next/navigation";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import type { ReactNode } from "react";

type DashboardLayoutProps = {
  children: ReactNode;
};

const navItems = [
  { label: "Overview", href: "/dashboard" },
  { label: "Shipments", href: "/dashboard/shipments" },
  { label: "Organizations", href: "/dashboard/organizations" },
];

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const account = await getActiveAccountFromCookies();

  if (!account) {
    redirect("/");
  }

  return (
    <div className="mx-auto flex min-h-screen min-w-full max-w-6xl flex-col gap-8 px-4 pb-16 bg-white">
      <DashboardNav items={navItems} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
