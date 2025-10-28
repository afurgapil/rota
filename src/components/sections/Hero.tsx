"use client";

import { Button } from "@/components/ui/button";
import { CheckCircle2, Shield, FileCheck } from "lucide-react";
import { motion } from "framer-motion";

const COPY = {
  headline: "Supply chain truth, recorded on-chain.",
  subheadline:
    "ROTA gives enterprises verifiable product histories and audit-ready records across suppliers—powered by Linera subchains.",
  primaryCTA: "Join Waitlist",
  secondaryCTA: "Request a Demo",
  trustBadge1: "Security First",
  trustBadge2: "Audit Ready",
  trustBadge3: "Enterprise Grade",
} as const;

interface HeroProps {
  onJoinWaitlist?: () => void;
  onRequestDemo?: () => void;
}

export function Hero({ onJoinWaitlist, onRequestDemo }: HeroProps) {
  const openWaitlist = () => {
    onJoinWaitlist?.();
  };

  const openDemo = () => {
    onRequestDemo?.();
  };

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white to-neutral-50 py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h1 className="text-4xl font-bold leading-tight text-neutral-900 md:text-5xl lg:text-6xl">
              {COPY.headline}
            </h1>
            <p className="text-lg leading-relaxed text-neutral-600 md:text-xl">
              {COPY.subheadline}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={openWaitlist}
                className="w-full sm:w-auto text-rota-blue border border-rota-blue rounded-md px-4 py-2 bg-white text-rota-blue hover:bg-rota-blue/10"
              >
                {COPY.primaryCTA}
              </button>
              <button
                onClick={openDemo}
                className="w-full sm:w-auto text-rota-blue border border-rota-blue rounded-md px-4 py-2 bg-rota-blue text-white hover:bg-rota-blue/90"
              >
                {COPY.secondaryCTA}
              </button>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-6 pt-4">
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <Shield className="h-5 w-5 text-rota-blue" />
                {COPY.trustBadge1}
              </div>
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <FileCheck className="h-5 w-5 text-rota-emerald" />
                {COPY.trustBadge2}
              </div>
              <div className="flex items-center gap-2 text-sm text-neutral-600">
                <CheckCircle2 className="h-5 w-5 text-rota-violet" />
                {COPY.trustBadge3}
              </div>
            </div>
          </motion.div>

          {/* Visual placeholder */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center justify-center"
          >
            <div className="relative h-full w-full">
              {/* Animated supply chain visualization */}
              <div className="rounded-lg border bg-linear-to-br from-neutral-50 to-neutral-100 p-8 shadow-xl">
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-rota-blue p-2">
                      <FileCheck className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-neutral-800">
                        Cold Chain Monitoring
                      </div>
                      <div className="text-xs text-neutral-500">
                        Temperature-controlled supply chain
                      </div>
                    </div>
                  </div>

                  {/* Trace Chain - Cold Chain Supply */}
                  {[
                    {
                      label: "Cold Storage",
                      status: "4°C",
                      icon: "❄️",
                      desc: "Temperature verified at source",
                    },
                    {
                      label: "Refrigerated Transport",
                      status: "2-8°C",
                      icon: "🚚",
                      desc: "Continuous temperature monitoring",
                    },
                    {
                      label: "Cold Distribution",
                      status: "3°C",
                      icon: "📦",
                      desc: "Chain of custody maintained",
                    },
                    {
                      label: "Market Storage",
                      status: "Chain Intact",
                      icon: "✅",
                      desc: "Cold chain unbroken",
                    },
                  ].map((step, i) => (
                    <motion.div
                      key={i}
                      className="flex items-center gap-3"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.15 }}
                    >
                      {/* Node */}
                      <div className="relative">
                        <div className="h-12 w-12 rounded-full bg-white border-2 border-rota-blue flex items-center justify-center text-2xl shadow-md">
                          {step.icon}
                        </div>
                        {i < 3 && (
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 h-6 w-0.5 bg-linear-to-b from-rota-blue to-transparent" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-neutral-800">
                            {step.label}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                            {step.status}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-500">
                          {step.desc}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-rota-blue">
                          <Shield className="h-3 w-3" />
                          On-chain verified
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {/* Footer Badge */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="flex items-center gap-2 p-3 bg-white rounded-lg shadow-sm border border-emerald-200"
                  >
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-medium text-emerald-700">
                      Cold chain integrity verified
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
