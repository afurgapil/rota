"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { subscribeNewsletter } from "@/app/actions/newsletter";

const DESCRIPTION =
  "ROTA brings provable truth to supply chains with Linera subchains—so enterprises can trace, verify, and audit every step.";
const FOOTER_LINKS = {
  privacy: "Privacy Policy",
  terms: "Terms of Service",
};
const RIGHTS = "All rights reserved.";

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const result = await subscribeNewsletter(email);

    if (result.success) {
      setSubmitted(true);
      setTimeout(() => {
        setEmail("");
        setSubmitted(false);
      }, 3000);
    } else {
      setError(result.error || "Failed to subscribe");
      setTimeout(() => setError(null), 3000);
    }

    setIsSubmitting(false);
  };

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

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="font-semibold text-rota-navy">Stay Updated</h3>
            <p className="text-sm text-neutral-600">
              Get the latest news about ROTA
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="flex-1"
                />
                <Button
                  type="submit"
                  disabled={isSubmitting || submitted}
                  size="default"
                  className="bg-rota-blue hover:bg-rota-blue/90"
                >
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
              {submitted && (
                <p className="text-sm text-emerald-600">
                  ✓ Subscribed successfully!
                </p>
              )}
              {error && <p className="text-sm text-red-600">{error}</p>}
            </form>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-rota-navy">Contact</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>platformrota@gmail.com</li>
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
