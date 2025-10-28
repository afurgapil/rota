"use server";

import { supabase, type DemoRequest } from "@/lib/supabase";
import { waitlistSchema, demoSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function submitWaitlist(formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company"),
      role: formData.get("role"),
      industry: formData.get("industry"),
      country: formData.get("country"),
      message: formData.get("message"),
    };

    const validated = waitlistSchema.parse(rawData);

    const lead = {
      name: validated.name,
      email: validated.email,
    };

    const { error } = await supabase.from("leads").insert(lead);

    if (error) {
      console.error("Supabase error:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: error.issues,
      };
    }
    console.error("Submit error:", error);
    return { success: false, error: "Failed to submit form" };
  }
}

export async function submitDemo(formData: FormData, locale: string = "en") {
  try {
    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company") || undefined,
      role: formData.get("role") || undefined,
      industry: formData.get("industry") || undefined,
      country: formData.get("country") || undefined,
      notes: formData.get("notes") || undefined,
    };

    const validated = demoSchema.parse(rawData);

    const demo: DemoRequest = {
      name: validated.name,
      email: validated.email,
      company: validated.company,
      role: validated.role,
      industry: validated.industry,
      country: validated.country,
      use_case: (formData.get("use_case") as string) || undefined,
      timezone: (formData.get("timezone") as string) || undefined,
      notes: validated.notes,
      locale,
    };

    const { error } = await supabase.from("demo_requests").insert(demo);

    if (error) {
      console.error("Supabase error:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: error.issues,
      };
    }
    console.error("Submit error:", error);
    return { success: false, error: "Failed to submit form" };
  }
}
