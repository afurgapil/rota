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
import { CheckCircle2 } from "lucide-react";

const useCases = ["Food Safety", "Pharma", "Automotive", "F&B", "Other"];

const DEMO_COPY = {
  title: "Request a Demo",
  name: "Name",
  email: "Email",
  company: "Company",
  role: "Role",
  industry: "Industry",
  country: "Country",
  useCase: "Use Case",
  notes: "Additional Notes",
  submit: "Request Demo",
  success: "Thank you! We'll reach out to schedule your demo.",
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
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    formData.append("use_case", useCase);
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
              {DEMO_COPY.success}
            </DialogTitle>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{DEMO_COPY.title}</DialogTitle>
              <DialogDescription>
                Schedule a personalized demo to see ROTA in action.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">{DEMO_COPY.name}</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name && (
                    <p className="text-sm text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">{DEMO_COPY.email} *</Label>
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
                  <Label htmlFor="company">{DEMO_COPY.company}</Label>
                  <Input id="company" {...register("company")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">{DEMO_COPY.role}</Label>
                  <Input id="role" {...register("role")} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="industry">{DEMO_COPY.industry}</Label>
                  <Input id="industry" {...register("industry")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">{DEMO_COPY.country}</Label>
                  <Input id="country" {...register("country")} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="useCase">{DEMO_COPY.useCase}</Label>
                <Select
                  value={useCase}
                  onValueChange={(value) => setUseCase(value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a use case" />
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
                <Label htmlFor="notes">{DEMO_COPY.notes}</Label>
                <Textarea id="notes" rows={3} {...register("notes")} />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : DEMO_COPY.submit}
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
