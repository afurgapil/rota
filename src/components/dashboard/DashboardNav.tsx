"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import Image from "next/image";
import { signOut } from "@/app/actions/auth";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";

type DashboardNavItem = {
  label: string;
  href: string;
};

type DashboardNavProps = {
  items: DashboardNavItem[];
};

export function DashboardNav({ items }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-sm font-semibold text-rota-blue">
          <Image src="/logo.png" alt="ROTA Logo" width={48} height={48} />
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "rounded-full px-4 py-2 transition",
                  isActive
                    ? "bg-rota-blue/10 text-rota-blue"
                    : "text-neutral-600 hover:bg-neutral-100",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <form
                action={
                  signOut as unknown as (formData: FormData) => Promise<void>
                }
              >
                <Button
                  variant="destructive"
                  type="submit"
                  className="w-full justify-between"
                >
                  Sign Out
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
        </nav>
      </div>
    </header>
  );
}
