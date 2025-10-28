"use client";

import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function TermsPage() {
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
            <FileText className="h-8 w-8 text-rota-blue" />
            <h1 className="text-4xl font-bold text-neutral-900">Terms of Service</h1>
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
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Agreement to Terms</h2>
              <p className="text-neutral-700 leading-relaxed">
                By accessing or using our website, you agree to be bound by these
                Terms of Service and all applicable laws and regulations. If you do
                not agree with any of these terms, you are prohibited from using or
                accessing this site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Use License</h2>
              <p className="text-neutral-700 leading-relaxed">
                Permission is granted to temporarily download one copy of the
                materials on ROTA&apos;s website for personal, non-commercial
                transitory viewing only. This is the grant of a license, not a
                transfer of title.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Disclaimer</h2>
              <p className="text-neutral-700 leading-relaxed">
                The materials on ROTA&apos;s website are provided on an &apos;as
                is&apos; basis. ROTA makes no warranties, expressed or implied, and
                hereby disclaims and negates all other warranties including, without
                limitation, implied warranties or conditions of merchantability,
                fitness for a particular purpose, or non-infringement of intellectual
                property or other violation of rights.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Limitations</h2>
              <p className="text-neutral-700 leading-relaxed">
                In no event shall ROTA or its suppliers be liable for any damages
                (including, without limitation, damages for loss of data or profit, or
                due to business interruption) arising out of the use or inability to
                use the materials on ROTA&apos;s website, even if ROTA or a ROTA
                authorized representative has been notified orally or in writing of
                the possibility of such damage.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-neutral-900 mb-3">Contact Us</h2>
              <p className="text-neutral-700 leading-relaxed">
                If you have questions about these Terms of Service, please contact us
                at:{" "}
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
