"use server";

import { revalidatePath } from "next/cache";
import {
  createCompany,
  registerBranch,
  invitePersonnel,
  assignParticipantRole,
} from "@/app/actions/organizations";
import type { ActionResult } from "@/app/actions/types";
import type { ParticipantPermission, ParticipantRole } from "@/lib/linera/types";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export const initialFormState: FormState = { status: "idle" };

function parsePermissions(raw: string | null): ParticipantPermission[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean) as ParticipantPermission[];
}

function parseOptionalNumber(value: FormDataEntryValue | null): number | undefined {
  if (value === null || value === undefined) return undefined;
  const raw = value.toString().trim();
  if (!raw) return undefined;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function handleActionResult<T>(
  result: ActionResult<T>,
  successMessage: string,
  revalidateTarget?: string,
): FormState {
  if (!result.success) {
    return {
      status: "error",
      message: result.error ?? "Request failed.",
    };
  }

  if (revalidateTarget) {
    revalidatePath(revalidateTarget);
  }

  return {
    status: "success",
    message: successMessage,
  };
}

export async function submitCreateCompany(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const name = formData.get("companyName")?.toString().trim();
  if (!name) {
    return {
      status: "error",
      message: "Company name is required.",
    };
  }

  const result = await createCompany({
    name,
    legalName: formData.get("companyLegalName")?.toString().trim() || undefined,
    registryNumber: formData.get("companyRegistryNumber")?.toString().trim() || undefined,
    timezone: formData.get("companyTimezone")?.toString().trim() || undefined,
    contactEmail: formData.get("companyEmail")?.toString().trim() || undefined,
    contactPhone: formData.get("companyPhone")?.toString().trim() || undefined,
  });

  return handleActionResult(result, "Company saved.", "/dashboard/organizations");
}

export async function submitRegisterBranch(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const companyId = formData.get("branchCompanyId")?.toString().trim();
  const code = formData.get("branchCode")?.toString().trim();
  const name = formData.get("branchName")?.toString().trim();

  if (!companyId || !code || !name) {
    return {
      status: "error",
      message: "Branch creation requires companyId, code, and name.",
    };
  }

  const result = await registerBranch({
    companyId,
    code,
    name,
    timezone: formData.get("branchTimezone")?.toString().trim() || undefined,
    contactEmail: formData.get("branchEmail")?.toString().trim() || undefined,
    contactPhone: formData.get("branchPhone")?.toString().trim() || undefined,
    address: {
      line1: formData.get("branchAddressLine1")?.toString().trim() || "",
      line2: formData.get("branchAddressLine2")?.toString().trim() || undefined,
      city: formData.get("branchCity")?.toString().trim() || "",
      state: formData.get("branchState")?.toString().trim() || undefined,
      postalCode: formData.get("branchPostalCode")?.toString().trim() || undefined,
      country: formData.get("branchCountry")?.toString().trim() || "",
      lat: parseOptionalNumber(formData.get("branchLat")),
      lon: parseOptionalNumber(formData.get("branchLon")),
    },
  });

  return handleActionResult(result, "Branch saved.", "/dashboard/organizations");
}

export async function submitInvitePersonnel(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const companyId = formData.get("personnelCompanyId")?.toString().trim();
  const firstName = formData.get("personnelFirstName")?.toString().trim();
  const lastName = formData.get("personnelLastName")?.toString().trim();
  const email = formData.get("personnelEmail")?.toString().trim();

  if (!companyId || !firstName || !lastName || !email) {
    return {
      status: "error",
      message: "Personnel onboarding requires company, name, and email.",
    };
  }

  const result = await invitePersonnel({
    companyId,
    branchId: formData.get("personnelBranchId")?.toString().trim() || undefined,
    firstName,
    lastName,
    email,
    phone: formData.get("personnelPhone")?.toString().trim() || undefined,
    title: formData.get("personnelTitle")?.toString().trim() || undefined,
    userChainId: formData.get("personnelUserChainId")?.toString().trim() || undefined,
  });

  return handleActionResult(result, "Personnel invite created.", "/dashboard/organizations");
}

export async function submitAssignParticipantRole(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const personnelId = formData.get("assignmentPersonnelId")?.toString().trim();
  const role = formData.get("assignmentRole")?.toString().trim() as ParticipantRole | undefined;
  const assignedBy = formData.get("assignmentAssignedBy")?.toString().trim();

  if (!personnelId || !role || !assignedBy) {
    return {
      status: "error",
      message: "Role assignment requires personnel ID, role, and assigning personnel.",
    };
  }

  const result = await assignParticipantRole({
    personnelId,
    shipmentId: formData.get("assignmentShipmentId")?.toString().trim() || undefined,
    role,
    permissions: parsePermissions(formData.get("assignmentPermissions")?.toString() ?? null),
    assignedBy,
  });

  return handleActionResult(result, "Role assignment updated.", "/dashboard/organizations");
}
