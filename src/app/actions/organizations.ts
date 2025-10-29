"use server";

import { z } from "zod";
import {
  PARTICIPANT_PERMISSIONS,
  type BranchAddress,
  type ParticipantPermission,
  type ParticipantRole,
} from "@/lib/linera/types";
import { type ActionResult } from "@/app/actions/types";
import {
  assignParticipantRoleSchema,
  branchProfileSchema,
  companyProfileSchema,
  invitePersonnelSchema,
} from "@/lib/validations";
import { getServiceRoleClient } from "@/lib/supabase-admin";

export type CreateCompanyInput = {
  name: string;
  legalName?: string;
  registryNumber?: string;
  timezone?: string;
  contactEmail?: string;
  contactPhone?: string;
};

export type CreateCompanyResult = {
  companyId: string;
};

export async function createCompany(
  input: CreateCompanyInput,
): Promise<ActionResult<CreateCompanyResult>> {
  try {
    const payload = companyProfileSchema.parse(input);
    const client = getServiceRoleClient();
    const { data, error } = await client
      .from("companies")
      .insert({
        name: payload.name.trim(),
        legal_name: payload.legalName?.trim() ?? null,
        registry_number: payload.registryNumber?.trim() ?? null,
        timezone: payload.timezone?.trim() ?? null,
        contact_email: payload.contactEmail?.trim() ?? null,
        contact_phone: payload.contactPhone?.trim() ?? null,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "Failed to create company",
      };
    }

    return {
      success: true,
      data: {
        companyId: data.id,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: {
          issues: error.issues,
        },
      };
    }

    console.error("createCompany action failed:", error);
    return {
      success: false,
      error: "Unexpected error while creating company",
    };
  }
}

export type RegisterBranchInput = {
  companyId: string;
  code: string;
  name: string;
  timezone?: string;
  address?: BranchAddress;
  contactEmail?: string;
  contactPhone?: string;
};

export type RegisterBranchResult = {
  branchId: string;
};

export async function registerBranch(
  input: RegisterBranchInput,
): Promise<ActionResult<RegisterBranchResult>> {
  try {
    const payload = branchProfileSchema.parse(input);
    const client = getServiceRoleClient();
    const normalizedCode = payload.code.trim().toUpperCase();
    const address = payload.address;
    const { data, error } = await client
      .from("company_branches")
      .insert({
        company_id: payload.companyId,
        code: normalizedCode,
        name: payload.name.trim(),
        timezone: payload.timezone?.trim() ?? null,
        address_line1: address?.line1?.trim() ?? null,
        address_line2: address?.line2?.trim() ?? null,
        city: address?.city?.trim() ?? null,
        state: address?.state?.trim() ?? null,
        postal_code: address?.postalCode?.trim() ?? null,
        country: address?.country?.trim() ?? null,
        latitude: address?.lat ?? null,
        longitude: address?.lon ?? null,
        contact_email: payload.contactEmail?.trim() ?? null,
        contact_phone: payload.contactPhone?.trim() ?? null,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "Failed to register branch",
      };
    }

    return {
      success: true,
      data: {
        branchId: data.id,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: { issues: error.issues },
      };
    }

    console.error("registerBranch action failed:", error);
    return {
      success: false,
      error: "Unexpected error while registering branch",
    };
  }
}

export type InvitePersonnelInput = {
  companyId: string;
  branchId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  userChainId?: string;
};

export type InvitePersonnelResult = {
  personnelId: string;
};

export async function invitePersonnel(
  input: InvitePersonnelInput,
): Promise<ActionResult<InvitePersonnelResult>> {
  try {
    const payload = invitePersonnelSchema.parse(input);
    const client = getServiceRoleClient();
    const { data, error } = await client
      .from("personnel")
      .insert({
        company_id: payload.companyId,
        branch_id: payload.branchId ?? null,
        first_name: payload.firstName.trim(),
        last_name: payload.lastName.trim(),
        email: payload.email.trim().toLowerCase(),
        phone: payload.phone?.trim() ?? null,
        title: payload.title?.trim() ?? null,
        user_chain_id: payload.userChainId?.trim() ?? null,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "Failed to invite personnel",
      };
    }

    return {
      success: true,
      data: {
        personnelId: data.id,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: { issues: error.issues },
      };
    }

    console.error("invitePersonnel action failed:", error);
    return {
      success: false,
      error: "Unexpected error while inviting personnel",
    };
  }
}

export type AssignRoleInput = {
  personnelId: string;
  shipmentId?: string;
  role: ParticipantRole;
  permissions: ParticipantPermission[];
  assignedBy: string;
};

export async function assignParticipantRole(
  input: AssignRoleInput,
): Promise<ActionResult> {
  try {
    const payload = assignParticipantRoleSchema.parse(input);
    const client = getServiceRoleClient();
    const allowedPermissions = new Set<ParticipantPermission>(PARTICIPANT_PERMISSIONS);
    const permissionsRecord = Array.from(new Set(payload.permissions)).reduce<
      Record<ParticipantPermission, true>
    >((accumulator, permission) => {
      const typedPermission = permission as ParticipantPermission;
      if (allowedPermissions.has(typedPermission)) {
        accumulator[typedPermission] = true;
      }
      return accumulator;
    }, {} as Record<ParticipantPermission, true>);

    const { error } = await client
      .from("personnel_assignments")
      .upsert(
        {
          personnel_id: payload.personnelId,
          shipment_id: payload.shipmentId ?? null,
          participant_role: payload.role,
          permissions: permissionsRecord,
          assigned_at: new Date().toISOString(),
          assigned_by: payload.assignedBy,
        },
        {
          onConflict: "personnel_id,shipment_id,participant_role",
        },
      );

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      data: undefined,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Validation failed",
        details: { issues: error.issues },
      };
    }

    console.error("assignParticipantRole action failed:", error);
    return {
      success: false,
      error: "Unexpected error while assigning participant role",
    };
  }
}
