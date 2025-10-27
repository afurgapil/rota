"use client";

import { motion } from "framer-motion";
import { Scan, Shield, FileSearch, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";

const PILLARS = [
  {
    title: "Trace",
    description: "End-to-end provenance with immutable event logs",
    icon: Scan,
    color: "text-rota-blue",
    bgColor: "bg-blue-50",
  },
  {
    title: "Verify",
    description: "Tamper-proof verification at every checkpoint",
    icon: Shield,
    color: "text-rota-emerald",
    bgColor: "bg-emerald-50",
  },
  {
    title: "Audit",
    description: "Audit-ready records and compliance mapping",
    icon: FileSearch,
    color: "text-rota-violet",
    bgColor: "bg-violet-50",
  },
  {
    title: "Automate",
    description: "Streamline workflows and reduce manual errors",
    icon: Zap,
    color: "text-rota-amber",
    bgColor: "bg-amber-50",
  },
] as const;

export function Solution() {

  return (
    <section id="solution" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-neutral-900 mb-4 md:text-4xl"
          >
            ROTA in 60 seconds
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-neutral-600 max-w-2xl mx-auto"
          >
            Four powerful capabilities that transform supply chain transparency
            and accountability.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full p-6 hover:shadow-lg transition-shadow">
                  <div
                    className={`${pillar.bgColor} inline-flex p-3 rounded-lg mb-4`}
                  >
                    <Icon className={`h-6 w-6 ${pillar.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-neutral-900">
                    {pillar.title}
                  </h3>
                  <p className="text-neutral-600 text-sm">
                    {pillar.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
