"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const FAQ_ENTRIES = [
  {
    question: "How secure is my supply chain data?",
    answer:
      "ROTA uses blockchain technology to ensure data integrity and immutability. Each company operates on its own isolated subchain, giving you complete control over data access and sharing.",
  },
  {
    question: "What about data privacy?",
    answer:
      "With Linera subchains, your data stays within your isolated chain. You control who sees what data through selective disclosure mechanisms, ensuring privacy while maintaining transparency.",
  },
  {
    question: "Can it handle high transaction volumes?",
    answer:
      "Yes. Linera's subchain architecture allows horizontal scaling with extremely high throughput and minimal fees, making it suitable for enterprise-scale supply chains.",
  },
  {
    question: "How long does integration take?",
    answer:
      "Integration timeline depends on your existing systems and data sources. Most enterprises start with our API-first approach and see results within 4-6 weeks for basic traceability.",
  },
  {
    question: "What's the pricing model?",
    answer:
      "Pricing is customized based on your needs and scale. Contact us for a personalized quote that fits your organization's requirements.",
  },
  {
    question: "Why Linera instead of other blockchains?",
    answer:
      "Linera's subchain architecture provides unique benefits: operational isolation, high throughput, low fees, and built-in interoperability. Each company can have its own subchain while still connecting to suppliers and auditors.",
  },
] as const;

export function FAQ() {

  return (
    <section id="faq" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-neutral-900 mb-4 md:text-4xl"
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-lg text-neutral-600"
          >
            Everything you need to know about ROTA
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-4">
            {FAQ_ENTRIES.map((faq, index) => (
              <AccordionItem
                key={faq.question}
                value={`${index}`}
                className="border rounded-lg px-4"
              >
                <AccordionTrigger className="text-left font-semibold">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-neutral-600">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
