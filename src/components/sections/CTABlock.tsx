"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const WAITLIST_LABEL = "Join Waitlist";
const DEMO_LABEL = "Request a Demo";

interface CTABlockProps {
  onJoinWaitlist?: () => void;
  onRequestDemo?: () => void;
}

export function CTABlock({ onJoinWaitlist, onRequestDemo }: CTABlockProps) {
  const handleWaitlist = () => {
    onJoinWaitlist?.();
  };

  const handleDemo = () => {
    onRequestDemo?.();
  };

  return (
    <section className="py-20 bg-linear-to-br from-rota-navy to-rota-charcoal text-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-3xl font-bold mb-6 md:text-4xl">
            Ready to transform your supply chain?
          </h2>
          <p className="text-lg text-neutral-300 mb-8 max-w-2xl mx-auto">
            Join leading enterprises using ROTA to build verifiable, audit-ready
            supply chains.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button
              size="lg"
              variant="secondary"
              onClick={handleWaitlist}
              className="bg-white text-rota-navy hover:bg-neutral-100 w-full sm:w-auto"
            >
              {WAITLIST_LABEL}
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={handleDemo}
              className="border-white! border text-white hover:bg-white/10 w-full sm:w-auto"
            >
              {DEMO_LABEL}
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
