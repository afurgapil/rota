"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import Image from "next/image";

const WAITLIST_LABEL = "Join Waitlist";
const DEMO_LABEL = "Request a Demo";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-linear-to-b from-blue-200 to-white  backdrop-blur supports-backdrop-filter:bg-neutral-50/60">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center">
            <Image src="/logo.png" alt="ROTA Logo" width={72} height={72} />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-6 md:flex">
            {siteConfig.mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-neutral-600 transition-colors hover:text-rota-blue"
              >
                {item.title}
              </Link>
            ))}
          </div>
        </div>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" asChild>
            <Link href="#waitlist">{WAITLIST_LABEL}</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="#demo">{DEMO_LABEL}</Link>
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6 text-rota-blue" />
          ) : (
            <Menu className="h-6 w-6 text-rota-blue" />
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="container mx-auto px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-2">
            {siteConfig.mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-neutral-600 transition-colors hover:text-rota-blue"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.title}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="#waitlist" onClick={() => setMobileMenuOpen(false)}>
                  {WAITLIST_LABEL}
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="#demo" onClick={() => setMobileMenuOpen(false)}>
                  {DEMO_LABEL}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
