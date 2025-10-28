"use client";

import { CheckCircle2, Mail, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-neutral-50 px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto max-w-2xl text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="mb-8"
        >
          <CheckCircle2 className="h-24 w-24 text-emerald-500 mx-auto mb-6" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4 mb-8"
        >
          <h1 className="text-4xl font-bold mb-4 text-neutral-900">
            Thank You!
          </h1>
          <p className="text-xl text-neutral-600 mb-6">
            We&apos;ve received your request and will be in touch shortly.
          </p>
          <p className="text-base text-neutral-500 max-w-xl mx-auto">
            Our team will review your information and reach out to you within
            the next few business days.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            asChild
            size="lg"
            className="w-full sm:w-auto h-12 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
          >
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            asChild
            className="w-full sm:w-auto h-12 text-base font-semibold rounded-lg border-neutral-300"
          >
            <Link href="/contact" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Contact Us
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
