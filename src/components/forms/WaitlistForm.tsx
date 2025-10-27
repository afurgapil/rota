"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { waitlistSchema, type WaitlistFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitWaitlist } from "@/app/actions/forms";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";

const WAITLIST_COPY = {
  title: "Join the Early Access Waitlist",
  name: "Name",
  email: "Email",
  company: "Company",
  role: "Role",
  industry: "Industry",
  country: "Country",
  message: "Message (optional)",
  submit: "Submit",
  success: "Thank you! We'll be in touch soon.",
  description:
    "Be among the first to experience ROTA's supply chain traceability.",
} as const;

export function WaitlistForm({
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
  } = useForm<WaitlistFormData>({
    resolver: zodResolver(waitlistSchema),
  });

  const onSubmit = async (data: WaitlistFormData) => {
    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    const result = await submitWaitlist(formData);

    if (result.success) {
      setIsSuccess(true);
      reset();
      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
      }, 2000);
    } else {
      console.error("Form submission error:", result.error);
      alert("Failed to submit. Please try again.");
    }
    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="h-16 w-16 text-rota-emerald mb-4" />
            <DialogTitle className="text-2xl mb-2">
              {WAITLIST_COPY.success}
            </DialogTitle>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{WAITLIST_COPY.title}</DialogTitle>
              <DialogDescription>
                {WAITLIST_COPY.description}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{WAITLIST_COPY.name}</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name && (
                    <p className="text-sm text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{WAITLIST_COPY.email} *</Label>
                  <Input id="email" type="email" {...register("email")} />
                  {errors.email && (
                    <p className="text-sm text-red-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">{WAITLIST_COPY.company}</Label>
                  <Input id="company" {...register("company")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">{WAITLIST_COPY.role}</Label>
                  <Input id="role" {...register("role")} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="industry">{WAITLIST_COPY.industry}</Label>
                  <Input id="industry" {...register("industry")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">{WAITLIST_COPY.country}</Label>
                  <Input id="country" {...register("country")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">{WAITLIST_COPY.message}</Label>
                <Textarea id="message" rows={3} {...register("message")} />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : WAITLIST_COPY.submit}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
