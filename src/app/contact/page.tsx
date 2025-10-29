"use client";

import { useState } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Mail, MessageSquare, Send, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { LoginForm } from "@/components/forms/LoginForm";

export default function ContactPage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        onOpenWaitlist={() => {}}
        onOpenDemo={() => {}}
        onOpenLogin={() => setLoginOpen(true)}
      />
      <main className="flex-1">
        <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-white to-neutral-50 px-4 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="container mx-auto max-w-4xl w-full"
          >
            {/* Header with Back Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="flex items-center justify-between mb-8"
            >
              <div className="flex items-center gap-3">
                <MessageSquare className="h-8 w-8 text-rota-blue" />
                <h1 className="text-4xl font-bold text-neutral-900">
                  Get in Touch
                </h1>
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
              className="prose prose-neutral max-w-none bg-white rounded-lg shadow-sm p-8 mb-8"
            >
              <p className="text-lg text-neutral-700 mb-6 leading-relaxed">
                Have a question about ROTA? Need help with your cold chain
                traceability? We&apos;re here to assist you.
              </p>

              {/* Content Grid */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-gradient-to-br from-neutral-50 to-white p-6 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rota-blue/10 mb-4">
                    <Mail className="h-6 w-6 text-rota-blue" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                    Email Us
                  </h3>
                  <p className="text-neutral-600 mb-4 text-sm">
                    Send us an email anytime!
                  </p>
                  <a
                    href="mailto:platformrota@gmail.com"
                    className="text-rota-blue hover:underline font-medium text-sm"
                  >
                    platformrota@gmail.com
                  </a>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-gradient-to-br from-neutral-50 to-white p-6 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 mb-4">
                    <MessageSquare className="h-6 w-6 text-emerald-500" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                    Quick Response
                  </h3>
                  <p className="text-neutral-600 mb-4 text-sm">
                    We typically respond within 24 hours
                  </p>
                  <span className="text-emerald-500 font-medium text-sm">
                    24h Response
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-gradient-to-br from-neutral-50 to-white p-6 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-500/10 mb-4">
                    <Send className="h-6 w-6 text-purple-500" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                    Support
                  </h3>
                  <p className="text-neutral-600 mb-4 text-sm">
                    We&apos;re here to help with any questions
                  </p>
                  <span className="text-purple-500 font-medium text-sm">
                    Expert Support
                  </span>
                </motion.div>
              </div>

              {/* CTA Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-center pt-6 border-t border-neutral-200"
              >
                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-neutral-900">
                  Ready to get started?
                </h2>
                <p className="text-neutral-600 mb-6 max-w-2xl mx-auto">
                  Fill out the form below and we&apos;ll get back to you as soon as
                  possible.
                </p>
                <Button
                  onClick={() => setContactOpen(true)}
                  size="lg"
                  className="h-12 px-8 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
                >
                  Open Contact Form
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </main>
      <Footer />

      <ContactForm open={contactOpen} onOpenChange={setContactOpen} />
      <LoginForm open={loginOpen} onOpenChange={setLoginOpen} />
    </div>
  );
}
