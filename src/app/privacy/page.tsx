"use client";

import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-white to-neutral-50 px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto max-w-4xl w-full"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-rota-blue" />
            <h1 className="text-4xl font-bold text-neutral-900">Privacy Policy</h1>
          </div>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="prose prose-neutral max-w-none bg-white rounded-lg shadow-sm p-8"
        >
          <p className="text-neutral-600 mb-6">
            <strong>Last updated:</strong> January 2024
          </p>

          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Introduction</h2>
              <p className="text-neutral-700 leading-relaxed">
                ROTA (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed
                to protecting your privacy. This Privacy Policy explains how we
                collect, use, disclose, and safeguard your information when you visit
                our website or use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Information We Collect</h2>
              <p className="text-neutral-700 mb-3 leading-relaxed">
                We may collect information about you in a variety of ways. The
                information we may collect on our website includes:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-neutral-700">
                <li>Personal data, such as name, email address, company, and role</li>
                <li>Usage data, including how you interact with our website</li>
                <li>
                  Technical data, such as IP address, browser type, and device
                  information
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">How We Use Your Information</h2>
              <p className="text-neutral-700 mb-3 leading-relaxed">
                We use the information collected for various purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-neutral-700">
                <li>To provide, operate, and maintain our website</li>
                <li>To improve, personalize, and expand our website</li>
                <li>To understand and analyze how you use our website</li>
                <li>To communicate with you, including for customer service</li>
                <li>
                  To send you updates, promotional materials, and other information
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Contact Us</h2>
              <p className="text-neutral-700 leading-relaxed">
                If you have questions about this Privacy Policy, please contact us at:{" "}
                <a href="mailto:platformrota@gmail.com" className="text-rota-blue hover:underline font-medium">
                  platformrota@gmail.com
                </a>
              </p>
            </section>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
