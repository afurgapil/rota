"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitContact } from "@/app/actions/contact";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CheckCircle2,
  Mail,
  Users,
  Building2,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ZodIssue } from "zod";

const CONTACT_COPY = {
  title: "Get in Touch",
  description:
    "Have a question or need assistance? We're here to help. Send us a message and we'll respond as soon as possible.",
  success: "Message sent!",
  successDesc:
    "Thank you for contacting us. We'll get back to you within 24 hours.",
} as const;

export function ContactForm({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    const result = await submitContact(formData);

    if (result.success) {
      setIsSuccess(true);
      reset();
      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
      }, 2500);
    } else {
      console.error("Form submission error:", result.error);
      console.error("Validation details:", result.details);

      const issues = Array.isArray(result.details)
        ? (result.details as ZodIssue[])
        : undefined;

      const issueText =
        issues && issues.length > 0
          ? `Please check the following fields:\n${issues
              .map((issue) => {
                const path = issue.path.length > 0 ? issue.path.join(".") : "form";
                return `- ${path}: ${issue.message}`;
              })
              .join("\n")}`
          : undefined;

      alert(issueText ?? result.error ?? "Failed to submit. Please try again.");
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl">
        {isSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center px-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <CheckCircle2 className="h-20 w-20 text-emerald-500 mb-6" />
            </motion.div>
            <DialogTitle className="text-2xl font-bold mb-2 text-neutral-900">
              {CONTACT_COPY.success}
            </DialogTitle>
            <p className="text-neutral-600">{CONTACT_COPY.successDesc}</p>
          </motion.div>
        ) : (
          <div className="px-8 py-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-3xl font-bold text-neutral-900 mb-2">
                {CONTACT_COPY.title}
              </DialogTitle>
              <DialogDescription className="text-base text-neutral-600">
                {CONTACT_COPY.description}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="name"
                    className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                  >
                    <Users className="h-4 w-4 text-rota-blue" />
                    Full Name *
                  </Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    className={errors.name ? "border-red-500 focus-visible:ring-red-500" : ""}
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                  >
                    <Mail className="h-4 w-4 text-rota-blue" />
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@company.com"
                    className={errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="company"
                  className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                >
                  <Building2 className="h-4 w-4 text-rota-blue" />
                  Company (Optional)
                </Label>
                <Input
                  id="company"
                  placeholder="Your Company"
                  className={errors.company ? "border-red-500 focus-visible:ring-red-500" : ""}
                  {...register("company")}
                />
                {errors.company && (
                  <p className="text-sm text-red-500">
                    {errors.company.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="subject"
                  className="text-sm font-medium text-neutral-700"
                >
                  Subject (Optional)
                </Label>
                <Input
                  id="subject"
                  placeholder="What is this regarding?"
                  className={errors.subject ? "border-red-500 focus-visible:ring-red-500" : ""}
                  {...register("subject")}
                />
                {errors.subject && (
                  <p className="text-sm text-red-500">
                    {errors.subject.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="message"
                  className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                >
                  <MessageSquare className="h-4 w-4 text-rota-blue" />
                  Message *
                </Label>
                <Textarea
                  id="message"
                  rows={5}
                  placeholder="Tell us how we can help you..."
                  {...register("message")}
                  className={`resize-none ${errors.message ? "border-red-500 focus-visible:ring-red-500" : "border-neutral-200 focus:border-rota-blue focus:ring-rota-blue"}`}
                />
                {errors.message && (
                  <p className="text-sm text-red-500">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

