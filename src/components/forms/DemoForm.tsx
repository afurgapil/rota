"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { demoSchema, type DemoFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { submitDemo } from "@/app/actions/forms";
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
  Globe,
  Calendar,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ZodIssue } from "zod";

const useCases = [
  "Food Safety & Cold Chain",
  "Pharma & Healthcare",
  "Automotive Parts",
  "Consumer Goods",
  "Other",
];

const DEMO_COPY = {
  title: "Request a Personalized Demo",
  description:
    "See ROTA's cold chain monitoring in action with a customized walkthrough.",
  success: "Demo request received!",
  successDesc:
    "Our team will reach out within 24 hours to schedule your session.",
} as const;

export function DemoForm({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [useCase, setUseCase] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DemoFormData>({
    resolver: zodResolver(demoSchema),
  });

  const onSubmit = async (data: DemoFormData) => {
    setIsSubmitting(true);
    const formData = new FormData();
    
    // Append non-empty values only
    Object.entries(data).forEach(([key, value]) => {
      if (value && value.trim()) {
        formData.append(key, value);
      }
    });
    
    // Add use_case and timezone
    if (useCase && useCase.trim()) {
      formData.append("use_case", useCase);
    }
    formData.append(
      "timezone",
      Intl.DateTimeFormat().resolvedOptions().timeZone
    );

    const result = await submitDemo(formData);

    if (result.success) {
      setIsSuccess(true);
      reset();
      setUseCase("");
      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
      }, 2000);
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
      <DialogContent className="max-h-[90vh] overflow-y-auto">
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
              {DEMO_COPY.success}
            </DialogTitle>
            <p className="text-neutral-600">{DEMO_COPY.successDesc}</p>
          </motion.div>
        ) : (
          <div className="px-8 py-8">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-3xl font-bold text-neutral-900 mb-2">
                {DEMO_COPY.title}
              </DialogTitle>
              <DialogDescription className="text-base text-neutral-600">
                {DEMO_COPY.description}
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
                    Full Name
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
                    Work Email *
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

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="company"
                    className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                  >
                    <Building2 className="h-4 w-4 text-rota-blue" />
                    Company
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
                    htmlFor="role"
                    className="text-sm font-medium text-neutral-700"
                  >
                    Role / Position
                  </Label>
                  <Input
                    id="role"
                    placeholder="e.g. Operations Director"
                    className={errors.role ? "border-red-500 focus-visible:ring-red-500" : ""}
                    {...register("role")}
                  />
                  {errors.role && (
                    <p className="text-sm text-red-500">
                      {errors.role.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="industry"
                    className="text-sm font-medium text-neutral-700"
                  >
                    Industry
                  </Label>
                  <Input
                    id="industry"
                    placeholder="e.g. Food & Beverage"
                    className={errors.industry ? "border-red-500 focus-visible:ring-red-500" : ""}
                    {...register("industry")}
                  />
                  {errors.industry && (
                    <p className="text-sm text-red-500">
                      {errors.industry.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="country"
                    className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                  >
                    <Globe className="h-4 w-4 text-rota-blue" />
                    Country
                  </Label>
                  <Input
                    id="country"
                    placeholder="Turkey"
                    className={errors.country ? "border-red-500 focus-visible:ring-red-500" : ""}
                    {...register("country")}
                  />
                  {errors.country && (
                    <p className="text-sm text-red-500">
                      {errors.country.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="useCase"
                  className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                >
                  <Calendar className="h-4 w-4 text-rota-blue" />
                  Primary Use Case
                </Label>
                <Select
                  value={useCase}
                  onValueChange={(value) => setUseCase(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your use case" />
                  </SelectTrigger>
                  <SelectContent>
                    {useCases.map((uc) => (
                      <SelectItem key={uc} value={uc}>
                        {uc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="notes"
                  className="text-sm font-medium flex items-center gap-2 text-neutral-700"
                >
                  <MessageSquare className="h-4 w-4 text-rota-blue" />
                  Additional Notes
                </Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="Tell us about your cold chain requirements or specific challenges..."
                  {...register("notes")}
                  className={`resize-none ${errors.notes ? "border-red-500 focus-visible:ring-red-500" : "border-neutral-200 focus:border-rota-blue focus:ring-rota-blue"}`}
                />
                {errors.notes && (
                  <p className="text-sm text-red-500">
                    {errors.notes.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-rota-blue hover:bg-rota-blue/90 rounded-lg shadow-sm"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Submitting..." : "Request Demo"}
              </Button>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
