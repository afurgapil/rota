"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Activity, FileCheck, Code } from "lucide-react";

const BENEFITS = [
  {
    title: "For Operations",
    description:
      "Real-time visibility across your entire supply chain with instant alerts and traceability",
    icon: Activity,
    gradient: "from-blue-500 to-blue-600",
  },
  {
    title: "For Compliance",
    description:
      "Immutable logs, ISO/ESG mapping, and audit-ready documentation automatically generated",
    icon: FileCheck,
    gradient: "from-emerald-500 to-emerald-600",
  },
  {
    title: "For IT",
    description:
      "API-first architecture that integrates seamlessly with ERP/MES/WMS systems",
    icon: Code,
    gradient: "from-violet-500 to-violet-600",
  },
] as const;

export function Benefits() {

  return (
    <section className="py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-neutral-900 mb-4 md:text-4xl"
          >
            Built for every stakeholder
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full p-8 hover:shadow-lg transition-shadow">
                  <div
                    className={`inline-flex p-3 rounded-lg mb-4 bg-linear-to-br ${benefit.gradient}`}
                  >
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-neutral-900">
                    {benefit.title}
                  </h3>
                  <p className="text-neutral-600">
                    {benefit.description}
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
