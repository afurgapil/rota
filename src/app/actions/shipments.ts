"use server";

import { z } from "zod";
import {
  type ComplianceSnapshot,
  type DeviceBinding,
  type GrantedParticipant,
  type ShipmentRoute,
  type SlaPolicy,
} from "@/lib/linera/types";
import { type ActionResult } from "@/app/actions/types";
import { getServiceRoleClient } from "@/lib/supabase-admin";
import { estimateComplianceSnapshot } from "@/lib/linera/compliance";
import {
  bindDevicesSchema,
  createShipmentSchema,
  finalizeShipmentSchema,
  grantParticipantsSchema,
  handoverSchema,
} from "@/lib/validations";

function toIsoTimestamp(value?: number) {
  if (value === undefined || value === null) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

function sortRouteLegs(route: ShipmentRoute): ShipmentRoute {
  return {
    ...route,
    legs: [...route.legs].sort((a, b) => a.sequence - b.sequence),
  };
}

function toPermissionsRecord(permissions: Record<string, boolean>) {
  return Object.entries(permissions).reduce<Record<string, true>>((acc, [key, value]) => {
    if (value) {
      acc[key] = true;
    }
    return acc;
  }, {});
}

export type CreateShipmentInput = {
  companyId: string;
  originBranchId: string;
  sku: string;
  lot: string;
  route: ShipmentRoute;
  sla: SlaPolicy;
  createdBy: string;
  plannedDeparture?: number;
  plannedArrival?: number;
};

export type CreateShipmentResult = {
  shipmentId: string;
};

export async function createShipment(
  input: CreateShipmentInput,
): Promise<ActionResult<CreateShipmentResult>> {
  try {
    const payload = createShipmentSchema.parse(input);
    const client = getServiceRoleClient();
    const normalizedRoute = sortRouteLegs(payload.route);

    const { data, error } = await client
      .from("shipments")
      .insert({
        company_id: payload.companyId,
        origin_branch_id: payload.originBranchId,
        created_by: payload.createdBy,
        sku: payload.sku.trim(),
        lot: payload.lot.trim(),
        route: normalizedRoute,
        sla: payload.sla,
        planned_departure: toIsoTimestamp(payload.plannedDeparture),
        planned_arrival: toIsoTimestamp(payload.plannedArrival),
        status: "planning",
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "Failed to create shipment",
      };
    }

    return {
      success: true,
      data: {
        shipmentId: data.id,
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

    console.error("createShipment action failed:", error);
    return {
      success: false,
      error: "Unexpected error while creating shipment",
    };
  }
}

export type GrantParticipantInput = {
  shipmentId: string;
  grantedBy: string;
  participants: GrantedParticipant[];
};

export async function grantParticipantAccess(
  input: GrantParticipantInput,
): Promise<ActionResult> {
  try {
    const payload = grantParticipantsSchema.parse(input);
    const client = getServiceRoleClient();

    const rows = payload.participants.map((participant) => ({
      shipment_id: payload.shipmentId,
      participant_key: participant.participantId,
      user_chain_id: participant.userChainId,
      role: participant.role,
      permissions: toPermissionsRecord(participant.permissions),
      company_id: participant.companyId,
      branch_id: participant.branchId ?? null,
      personnel_id: participant.personnelId ?? null,
      display_name: participant.displayName?.trim() ?? null,
      granted_by: payload.grantedBy,
      granted_at: new Date().toISOString(),
      metadata: {},
    }));

    const { error } = await client
      .from("shipment_participants")
      .upsert(rows, {
        onConflict: "shipment_id,participant_key",
      });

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

    console.error("grantParticipantAccess action failed:", error);
    return {
      success: false,
      error: "Unexpected error while granting participant access",
    };
  }
}

export type BindDeviceInput = {
  shipmentId: string;
  boundBy?: string;
  devices: DeviceBinding[];
};

export async function bindDevices(
  input: BindDeviceInput,
): Promise<ActionResult> {
  try {
    const payload = bindDevicesSchema.parse(input);
    const client = getServiceRoleClient();
    const nowIso = new Date().toISOString();

    const rows = payload.devices.map((device) => {
      const actor = device.boundBy ?? payload.boundBy;

      return {
        shipment_id: payload.shipmentId,
        device_id: device.deviceId,
        device_type: device.deviceType,
        telemetry_chain_id: device.telemetryChainId ?? null,
        calibration_hash: device.calibrationHash ?? null,
        label: device.label?.trim() ?? null,
        bound_at: toIsoTimestamp(device.boundAt) ?? nowIso,
        bound_by: actor!,
        branch_id: device.branchId ?? null,
        metadata: {},
      };
    });

    const { error } = await client
      .from("shipment_devices")
      .upsert(rows, {
        onConflict: "shipment_id,device_id",
      });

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

    console.error("bindDevices action failed:", error);
    return {
      success: false,
      error: "Unexpected error while binding devices",
    };
  }
}

export type HandoverInput = {
  shipmentId: string;
  fromParticipantId: string;
  toParticipantId: string;
  performedBy: string;
  custodyEvidenceHash?: string;
  notedIssues?: string;
  performedAt?: number;
};

export async function recordHandover(
  input: HandoverInput,
): Promise<ActionResult> {
  try {
    const payload = handoverSchema.parse(input);
    const client = getServiceRoleClient();
    const performedAtIso = toIsoTimestamp(payload.performedAt) ?? new Date().toISOString();

    const { error } = await client.from("shipment_custody_transfers").insert({
      shipment_id: payload.shipmentId,
      from_participant: payload.fromParticipantId,
      to_participant: payload.toParticipantId,
      performed_by: payload.performedBy,
      performed_at: performedAtIso,
      evidence_hash: payload.custodyEvidenceHash ?? null,
      noted_issues: payload.notedIssues ?? null,
    });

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

    console.error("recordHandover action failed:", error);
    return {
      success: false,
      error: "Unexpected error while recording custody transfer",
    };
  }
}

export type FinalizeShipmentInput = {
  shipmentId: string;
  performedBy: string;
  outcome: "accepted" | "rejected";
  reason?: string;
  qualityScore?: number;
  compliance?: ComplianceSnapshot;
  deliveredAt?: number;
  performedAt?: number;
};

export async function finalizeShipment(
  input: FinalizeShipmentInput,
): Promise<ActionResult> {
  try {
    const payload = finalizeShipmentSchema.parse(input);
    const client = getServiceRoleClient();

    type ShipmentSlaRow = { sla: SlaPolicy };
    const { data: existingShipment, error: fetchError } = await client
      .from("shipments")
      .select("sla")
      .eq("id", payload.shipmentId)
      .maybeSingle<ShipmentSlaRow>();

    if (fetchError) {
      return {
        success: false,
        error: fetchError.message,
      };
    }

    if (!existingShipment) {
      return {
        success: false,
        error: "Shipment not found",
      };
    }

    const performedAtIso = toIsoTimestamp(payload.performedAt) ?? new Date().toISOString();
    const deliveredAtIso = toIsoTimestamp(payload.deliveredAt);
    let compliance = payload.compliance ?? null;
    let qualityScore = payload.qualityScore ?? compliance?.qualityScore ?? null;
    const finalStatus = payload.outcome === "accepted" ? "finalized" : "rejected";

    if (!compliance) {
      const estimatedCompliance = estimateComplianceSnapshot({
        sla: existingShipment.sla,
        totalExcursionSec: 0,
        criticalEvents: [],
        manualQuality: qualityScore,
      });
      compliance = estimatedCompliance;
      qualityScore = estimatedCompliance.qualityScore;
    } else if (qualityScore === null || qualityScore === undefined) {
      qualityScore = compliance.qualityScore;
    }

    const { error } = await client
      .from("shipments")
      .update({
        status: finalStatus,
        final_outcome: payload.outcome,
        finalized_by: payload.performedBy,
        finalized_at: performedAtIso,
        finalization_reason: payload.reason ?? null,
        quality_score: qualityScore,
        compliance_snapshot: compliance,
        delivered_at: deliveredAtIso,
      })
      .eq("id", payload.shipmentId);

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

    console.error("finalizeShipment action failed:", error);
    return {
      success: false,
      error: "Unexpected error while finalizing shipment",
    };
  }
}
