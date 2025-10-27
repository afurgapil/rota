"use client";

import Link from "next/link";
import Image from "next/image";

const DESCRIPTION =
  "ROTA brings provable truth to supply chains with Linera subchains—so enterprises can trace, verify, and audit every step.";
const FOOTER_LINKS = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
};
const RIGHTS = "All rights reserved.";

export function Footer() {
  return (
    <footer className="border-t bg-neutral-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4 flex flex-col items-center gap-2">
            <Image src="/logo.png" alt="ROTA Logo" width={144} height={144} />
            <p className="text-sm text-neutral-600">{DESCRIPTION}</p>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-rota-navy">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/privacy"
                  className="text-neutral-600 hover:text-rota-blue"
                >
                  {FOOTER_LINKS.privacy}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-neutral-600 hover:text-rota-blue"
                >
                  {FOOTER_LINKS.terms}
                </Link>
              </li>
            </ul>
          </div>

          {/* Placeholder for future links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-rota-navy">Resources</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>Documentation (Coming Soon)</li>
              <li>Blog (Coming Soon)</li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-rota-navy">Contact</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>hello@use-rota.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-neutral-600">
          © {new Date().getFullYear()} ROTA. {RIGHTS}
        </div>
      </div>
    </footer>
  );
}
