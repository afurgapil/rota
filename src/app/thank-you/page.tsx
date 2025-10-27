import { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Thank You | ROTA",
  description: "Thank you for your interest in ROTA",
};

export default function ThankYouPage() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-32">
      <div className="text-center">
        <CheckCircle2 className="h-16 w-16 text-rota-emerald mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4 text-neutral-900">Thank You!</h1>
        <p className="text-lg text-neutral-600 mb-8">
          We&apos;ve received your request and will be in touch shortly.
        </p>
        <p className="text-neutral-600 mb-8">
          Our team will review your information and reach out to you within the
          next few business days.
        </p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Button asChild size="lg">
            <Link href="/">Back to Home</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="mailto:hello@use-rota.com">Contact Us</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
