"use client";

import { useState } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Mail, MessageSquare, Send } from "lucide-react";
import { motion } from "framer-motion";

export default function ContactPage() {
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header onOpenWaitlist={() => {}} onOpenDemo={() => {}} />
      <main className="flex-1">
        <div className="container mx-auto max-w-5xl px-4 py-16 md:py-24">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-neutral-900">
              Get in Touch
            </h1>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Have a question about ROTA? Need help with your cold chain
              traceability? We're here to assist you.
            </p>
          </motion.div>

          {/* Content Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-8 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rota-blue/10 mb-4">
                <Mail className="h-6 w-6 text-rota-blue" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                Email Us
              </h3>
              <p className="text-neutral-600 mb-4">Send us an email anytime!</p>
              <a
                href="mailto:hello@use-rota.com"
                className="text-rota-blue hover:underline font-medium"
              >
                hello@use-rota.com
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-8 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/10 mb-4">
                <MessageSquare className="h-6 w-6 text-emerald-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                Quick Response
              </h3>
              <p className="text-neutral-600 mb-4">
                We typically respond within 24 hours
              </p>
              <span className="text-emerald-500 font-medium">24h Response</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-8 rounded-lg border border-neutral-200 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-purple-500/10 mb-4">
                <Send className="h-6 w-6 text-purple-500" />
              </div>
              <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                Support
              </h3>
              <p className="text-neutral-600 mb-4">
                We're here to help with any questions
              </p>
              <span className="text-purple-500 font-medium">
                Expert Support
              </span>
            </motion.div>
          </div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <div className="bg-neutral-50 rounded-2xl p-8 md:p-12 border border-neutral-200">
              <h2 className="text-2xl md:text-3xl font-bold mb-4 text-neutral-900">
                Ready to get started?
              </h2>
              <p className="text-neutral-600 mb-8 max-w-2xl mx-auto">
                Fill out the form below and we'll get back to you as soon as
                possible.
              </p>
              <Button
                onClick={() => setContactOpen(true)}
                size="lg"
                className="h-12 px-8 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
              >
                Open Contact Form
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />

      <ContactForm open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  );
}

