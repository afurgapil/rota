"use server";

import { supabase } from "@/lib/supabase";
import { contactSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function submitContact(formData: FormData) {
  try {
    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      company: formData.get("company"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    };

    const validated = contactSchema.parse(rawData);

    const { error } = await supabase.from("contact_messages").insert({
      name: validated.name,
      email: validated.email,
      company: validated.company || null,
      subject: validated.subject || null,
      message: validated.message,
    });

    if (error) {
      console.error("Supabase error:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/contact");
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


