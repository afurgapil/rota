"use server";

import { supabase, type Lead, type DemoRequest } from "@/lib/supabase";
import { waitlistSchema, demoSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function submitWaitlist(
  formData: FormData,
  locale: string = "en"
) {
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

    const lead: Lead = {
      ...validated,
      locale,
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
      company: formData.get("company"),
      role: formData.get("role"),
      industry: formData.get("industry"),
      country: formData.get("country"),
      timezone: formData.get("timezone"),
      use_case: formData.get("use_case"),
      notes: formData.get("notes"),
    };

    const validated = demoSchema.parse(rawData);

    const demo: DemoRequest = {
      ...validated,
      use_case: formData.get("use_case") as string,
      timezone: formData.get("timezone") as string,
      notes: formData.get("notes") as string,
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
