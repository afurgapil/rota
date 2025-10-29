"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { getCurrentUser, signOut } from "@/app/actions/auth";

const WAITLIST_LABEL = "Join Waitlist";
const DEMO_LABEL = "Request a Demo";
const LOGIN_LABEL = "Log In";
const DASHBOARD_LABEL = "Dashboard";
const SIGN_OUT_LABEL = "Sign Out";

interface HeaderProps {
  onOpenWaitlist?: () => void;
  onOpenDemo?: () => void;
  onOpenLogin?: () => void;
}

type CurrentUser = Awaited<ReturnType<typeof getCurrentUser>>;

export function Header({ onOpenWaitlist, onOpenDemo, onOpenLogin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
    } catch (error) {
      console.error("Failed to fetch current user", error);
      setCurrentUser(null);
    }
  }, []);

  useEffect(() => {
    void refreshUser();

    const handleAuthChange = () => {
      void refreshUser();
    };

    window.addEventListener("demo-auth-change", handleAuthChange);

    return () => {
      window.removeEventListener("demo-auth-change", handleAuthChange);
    };
  }, [refreshUser]);

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOut();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("demo-auth-change"));
      }
      if (pathname === "/dashboard") {
        router.replace("/");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-linear-to-b from-blue-200 to-white  backdrop-blur supports-backdrop-filter:bg-neutral-50/60">
      <nav className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center">
            <Image src="/logo.png" alt="ROTA Logo" width={48} height={48} />
          </Link>

          {/* Desktop Navigation removed as per request */}
        </div>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" size="sm" onClick={onOpenWaitlist}>
            {WAITLIST_LABEL}
          </Button>
          <Button size="sm" onClick={onOpenDemo}>
            {DEMO_LABEL}
          </Button>
          {currentUser ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">{DASHBOARD_LABEL}</Link>
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleSignOut}
                disabled={authLoading}
              >
                {authLoading ? "Signing out..." : SIGN_OUT_LABEL}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={onOpenLogin}>
              {LOGIN_LABEL}
            </Button>
          )}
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

      {/* Mobile Navigation (links removed, only CTAs remain) */}
      {mobileMenuOpen && (
        <div className="container mx-auto px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWaitlist?.();
                }}
              >
                {WAITLIST_LABEL}
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenDemo?.();
                }}
              >
                {DEMO_LABEL}
              </Button>
              {currentUser ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    onClick={() => {
                      setMobileMenuOpen(false);
                    }}
                  >
                    <Link href="/dashboard">{DASHBOARD_LABEL}</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await handleSignOut();
                    }}
                    disabled={authLoading}
                  >
                    {authLoading ? "Signing out..." : SIGN_OUT_LABEL}
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin?.();
                  }}
                >
                  {LOGIN_LABEL}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
