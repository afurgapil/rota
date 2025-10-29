"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createShipment,
  grantParticipantAccess,
  bindDevices,
  recordHandover,
  finalizeShipment,
} from "@/app/actions/shipments";
import type {
  ComplianceSnapshot,
  DeviceBinding,
  DeviceType,
  ParticipantPermission,
  ParticipantRole,
} from "@/lib/linera/types";
import type { ActionResult } from "@/app/actions/types";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export const initialFormState: FormState = { status: "idle" };

function parseNumber(value: FormDataEntryValue | null) {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function parseTimestamp(value: FormDataEntryValue | null) {
  if (!value) return undefined;
  const raw = value.toString();
  if (!raw) return undefined;
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function parsePermissions(raw: string | null): Record<string, boolean> {
  const record: Record<string, boolean> = { readShipment: true };
  if (!raw) {
    return record;
  }

  raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((permission) => {
      record[permission as ParticipantPermission] = true;
    });

  return record;
}

function handleActionResult(
  result: ActionResult,
  successMessage: string,
): FormState {
  if (!result.success) {
    return {
      status: "error",
      message: result.error ?? "Request failed.",
    };
  }

  return {
    status: "success",
    message: successMessage,
  };
}

export async function submitCreateShipment(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const companyId = formData.get("companyId")?.toString().trim();
  const originBranchId = formData.get("originBranchId")?.toString().trim();
  const destinationBranchId = formData.get("destinationBranchId")?.toString().trim();
  const createdBy = formData.get("createdBy")?.toString().trim();
  const sku = formData.get("sku")?.toString().trim();
  const lot = formData.get("lot")?.toString().trim();
  const routeId = formData.get("routeId")?.toString().trim() || randomUUID();
  const originCode = formData.get("originCode")?.toString().trim() || "ORIGIN";
  const originName = formData.get("originName")?.toString().trim() || undefined;
  const destinationCode = formData.get("destinationCode")?.toString().trim() || "DEST";
  const destinationName =
    formData.get("destinationName")?.toString().trim() || undefined;
  const legMode = formData.get("legMode")?.toString().trim() || undefined;

  if (!companyId || !originBranchId || !destinationBranchId || !createdBy || !sku || !lot) {
    return {
      status: "error",
      message: "Please provide companyId, originBranchId, destinationBranchId, createdBy, sku, and lot.",
    };
  }

  const temperatureMin = parseNumber(formData.get("temperatureMin"));
  const temperatureMax = parseNumber(formData.get("temperatureMax"));
  const maxExcursionSec = parseNumber(formData.get("maxExcursionSec"));
  const criticalDelta = parseNumber(formData.get("criticalDelta"));
  const humidityMin = parseNumber(formData.get("humidityMin"));
  const humidityMax = parseNumber(formData.get("humidityMax"));
  const plannedDeparture = parseTimestamp(formData.get("plannedDeparture"));
  const plannedArrival = parseTimestamp(formData.get("plannedArrival"));

  if (temperatureMin === undefined || temperatureMax === undefined || maxExcursionSec === undefined) {
    return {
      status: "error",
      message: "Temperature range and maximum excursion duration are required to compute the SLA.",
    };
  }

  const route = {
    routeId,
    origin: {
      companyId,
      branchId: originBranchId,
      code: originCode,
      name: originName,
    },
    destination: {
      companyId,
      branchId: destinationBranchId,
      code: destinationCode,
      name: destinationName,
    },
    legs: [
      {
        sequence: 0,
        from: {
          companyId,
          branchId: originBranchId,
          code: originCode,
          name: originName,
        },
        to: {
          companyId,
          branchId: destinationBranchId,
          code: destinationCode,
          name: destinationName,
        },
        mode: legMode as "road" | "air" | "sea" | "rail" | undefined,
        plannedDepartAt: plannedDeparture,
        plannedArriveAt: plannedArrival,
      },
    ],
    expectedDepartAt: plannedDeparture,
    expectedArriveAt: plannedArrival,
  };

  const sla = {
    temperature: {
      minCelsius: temperatureMin,
      maxCelsius: temperatureMax,
    },
    maxExcursionSec: maxExcursionSec,
    criticalDeltaCelsius: criticalDelta,
    humidity:
      humidityMin !== undefined && humidityMax !== undefined
        ? {
            minRelativeHumidity: humidityMin,
            maxRelativeHumidity: humidityMax,
          }
        : undefined,
  };

  const result = await createShipment({
    companyId,
    originBranchId,
    sku,
    lot,
    route,
    sla,
    createdBy,
    plannedDeparture,
    plannedArrival,
  });

  if (!result.success) {
    return {
      status: "error",
      message: result.error ?? "Failed to create shipment.",
    };
  }

  redirect(`/dashboard/shipments/${result.data.shipmentId}`);
}

export async function submitGrantParticipant(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const shipmentId = formData.get("shipmentId")?.toString().trim();
  const grantedBy = formData.get("grantedBy")?.toString().trim();
  const participantId = formData.get("participantId")?.toString().trim();
  const userChainId = formData.get("userChainId")?.toString().trim();
  const role = formData.get("role")?.toString().trim();
  const companyId = formData.get("participantCompanyId")?.toString().trim();
  const branchId = formData.get("participantBranchId")?.toString().trim();
  const personnelId = formData.get("personnelId")?.toString().trim();
  const displayName = formData.get("displayName")?.toString().trim();
  const permissionsRaw = formData.get("permissions")?.toString() ?? null;

  if (!shipmentId || !grantedBy || !participantId || !userChainId || !role || !companyId) {
    return {
      status: "error",
      message: "Participant authorization requires all mandatory fields.",
    };
  }

  const permissions = parsePermissions(permissionsRaw);

  const participantRole = role as ParticipantRole;

  const result = await grantParticipantAccess({
    shipmentId,
    grantedBy,
    participants: [
      {
        participantId,
        userChainId,
        role: participantRole,
        permissions,
        companyId,
        branchId: branchId || undefined,
        personnelId: personnelId || undefined,
        displayName: displayName || undefined,
      },
    ],
  });

  revalidatePath(`/dashboard/shipments/${shipmentId}`);
  return handleActionResult(result, "Participant access updated.");
}

export async function submitBindDevice(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const shipmentId = formData.get("shipmentId")?.toString().trim();
  const boundBy = formData.get("boundBy")?.toString().trim();
  const deviceId = formData.get("deviceId")?.toString().trim();
  const deviceType = formData.get("deviceType")?.toString().trim() as DeviceType | undefined;
  const telemetryChainId = formData.get("telemetryChainId")?.toString().trim();
  const calibrationHash = formData.get("calibrationHash")?.toString().trim();
  const label = formData.get("deviceLabel")?.toString().trim();
  const branchId = formData.get("deviceBranchId")?.toString().trim();
  const boundAt = parseTimestamp(formData.get("boundAt")) ?? Date.now();

  if (!shipmentId || !deviceId || !deviceType) {
    return {
      status: "error",
      message: "Device binding requires shipmentId, deviceId, and deviceType.",
    };
  }

  const devices: DeviceBinding[] = [
    {
      deviceId,
      deviceType: deviceType  ,
      telemetryChainId: telemetryChainId || undefined,
      calibrationHash: calibrationHash || undefined,
      label: label || undefined,
      boundAt,
      boundBy: boundBy || undefined,
      branchId: branchId || undefined,
    },
  ];

  const result = await bindDevices({
    shipmentId,
    boundBy: boundBy || undefined,
    devices,
  });

  revalidatePath(`/dashboard/shipments/${shipmentId}`);
  return handleActionResult(result, "Device bindings updated.");
}

export async function submitHandover(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const shipmentId = formData.get("shipmentId")?.toString().trim();
  const fromParticipantId = formData.get("fromParticipantId")?.toString().trim();
  const toParticipantId = formData.get("toParticipantId")?.toString().trim();
  const performedBy = formData.get("handoverPerformedBy")?.toString().trim();
  const custodyEvidenceHash = formData.get("custodyEvidenceHash")?.toString().trim();
  const notedIssues = formData.get("handoverIssues")?.toString().trim();
  const performedAt = parseTimestamp(formData.get("handoverPerformedAt"));

  if (!shipmentId || !fromParticipantId || !toParticipantId || !performedBy) {
    return {
      status: "error",
      message: "Custody transfer requires all mandatory fields.",
    };
  }

  const result = await recordHandover({
    shipmentId,
    fromParticipantId,
    toParticipantId,
    performedBy,
    custodyEvidenceHash: custodyEvidenceHash || undefined,
    notedIssues: notedIssues || undefined,
    performedAt,
  });

  revalidatePath(`/dashboard/shipments/${shipmentId}`);
  return handleActionResult(result, "Custody checkpoint recorded.");
}

export async function submitFinalizeShipment(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  "use server";

  const shipmentId = formData.get("shipmentId")?.toString().trim();
  const performedBy = formData.get("finalizedBy")?.toString().trim();
  const outcome = formData.get("finalOutcome")?.toString().trim();
  const reason = formData.get("finalReason")?.toString().trim();
  const qualityScore = parseNumber(formData.get("qualityScore"));
  const deliveredAt = parseTimestamp(formData.get("deliveredAt"));
  const performedAt = parseTimestamp(formData.get("finalizedAt"));
  const complianceRaw = formData.get("complianceJson")?.toString().trim();

  if (!shipmentId || !performedBy || !outcome) {
    return {
      status: "error",
      message: "Shipment finalization requires shipmentId, performedBy, and outcome.",
    };
  }

  let compliance: ComplianceSnapshot | undefined;
  if (complianceRaw) {
    try {
      compliance = JSON.parse(complianceRaw) as ComplianceSnapshot;
    } catch (error) {
      console.error("Compliance JSON parse error:", error);
      return {
        status: "error",
        message: "Compliance JSON parse edilemedi.",
      };
    }
  }

  const result = await finalizeShipment({
    shipmentId,
    performedBy,
    outcome: outcome as "accepted" | "rejected",
    reason: reason || undefined,
    qualityScore,
    deliveredAt,
    performedAt,
    compliance,
  });

  revalidatePath(`/dashboard/shipments/${shipmentId}`);
  return handleActionResult(result, "Shipment finalized.");
}
