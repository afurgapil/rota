"use client";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Package,
  Truck,
  Warehouse,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";
import { useRef } from "react";

type Stage = {
  stage: string;
  location: string;
  timestamp: string;
  hash: string;
  status: string;
  icon: LucideIcon;
  color: string;
};

type StageCardProps = {
  stage: Stage;
  progress: MotionValue<number>;
};

function StageCard({ stage, progress }: StageCardProps) {
  const opacity = useTransform(progress, [0, 1], [0.3, 1]);
  const y = useTransform(progress, [0, 1], [50, 0]);
  const Icon = stage.icon;

  return (
    <motion.div
      style={{
        opacity,
        y,
      }}
    >
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4 flex-1">
            <div className={`p-3 rounded-lg ${stage.color}`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-neutral-900">{stage.stage}</h3>
              <p className="text-sm text-neutral-600">{stage.location}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:text-right">
            <p className="text-xs font-mono text-neutral-600">
              {stage.timestamp}
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {stage.status}
              </Badge>
              <p className="text-xs font-mono text-neutral-700">{stage.hash}</p>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function SampleTrace() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const stages: Stage[] = [
    {
      stage: "Harvest",
      location: "Farm A, California",
      timestamp: "2024-01-15 08:30",
      hash: "0x8a3f2b...",
      status: "Verified",
      icon: Package,
      color: "bg-rota-emerald",
    },
    {
      stage: "Processing",
      location: "Processing Plant B, Oregon",
      timestamp: "2024-01-15 14:22",
      hash: "0x7c4d9e...",
      status: "Verified",
      icon: Package,
      color: "bg-rota-blue",
    },
    {
      stage: "Transport",
      location: "Truck #CA-4521, I-5 Highway",
      timestamp: "2024-01-16 10:15",
      hash: "0x6b3c8f...",
      status: "In Transit",
      icon: Truck,
      color: "bg-rota-amber",
    },
    {
      stage: "Distribution Center",
      location: "DC Warehouse, Los Angeles",
      timestamp: "2024-01-16 18:45",
      hash: "0x5a2d7c...",
      status: "Received",
      icon: Warehouse,
      color: "bg-rota-violet",
    },
    {
      stage: "Retail",
      location: "Store #1234, Beverly Hills",
      timestamp: "2024-01-17 09:00",
      hash: "0x491b6a...",
      status: "In Stock",
      icon: ShoppingCart,
      color: "bg-rota-emerald",
    },
  ];

  return (
    <section id="sample-trace" className="py-20 bg-neutral-50">
      <div className="container mx-auto px-4" ref={ref}>
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-neutral-900 mb-4 md:text-4xl"
          >
            See a Sample Trace
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-neutral-600 max-w-2xl mx-auto"
          >
            Watch how ROTA tracks a product from source to shelf in real-time
          </motion.p>
        </div>

        <div className="space-y-6 max-w-4xl mx-auto">
          {stages.map((stage) => (
            <StageCard
              key={stage.stage}
              stage={stage}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
