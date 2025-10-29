import { z } from "zod";
import {
  DEVICE_TYPES,
  PARTICIPANT_PERMISSIONS,
  PARTICIPANT_ROLES,
  type DeviceType,
  type ParticipantPermission,
  type ParticipantRole,
} from "./linera/types";

export const waitlistSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

export const demoSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().optional(),
  role: z.string().optional(),
  industry: z.string().optional(),
  country: z.string().optional(),
  notes: z.string().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  company: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export type WaitlistFormData = z.infer<typeof waitlistSchema>;
export type DemoFormData = z.infer<typeof demoSchema>;
export type ContactFormData = z.infer<typeof contactSchema>;

const roleSet = new Set<ParticipantRole>(PARTICIPANT_ROLES);
const permissionSet = new Set<ParticipantPermission>(PARTICIPANT_PERMISSIONS);
const deviceTypeSet = new Set<DeviceType>(DEVICE_TYPES);

const participantRoleSchema = z
  .string()
  .refine((value): value is ParticipantRole => roleSet.has(value as ParticipantRole), {
    message: "Invalid participant role",
  });

const participantPermissionSchema = z
  .string()
  .refine(
    (value): value is ParticipantPermission =>
      permissionSet.has(value as ParticipantPermission),
    {
      message: "Invalid participant permission",
    },
  );

export const companyProfileSchema = z.object({
  name: z.string().min(2, "Company name must be at least 2 characters"),
  legalName: z.string().min(2).optional(),
  registryNumber: z.string().min(2).optional(),
  timezone: z.string().min(2).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().min(4).optional(),
});

export const branchAddressSchema = z.object({
  line1: z.string().min(2),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().optional(),
  postalCode: z.string().min(3).optional(),
  country: z.string().min(2),
  lat: z.number().optional(),
  lon: z.number().optional(),
});

export const branchProfileSchema = z.object({
  companyId: z.string().uuid(),
  code: z.string().min(2),
  name: z.string().min(2),
  timezone: z.string().min(2).optional(),
  address: branchAddressSchema.optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().min(4).optional(),
});

export const invitePersonnelSchema = z.object({
  companyId: z.string().uuid(),
  branchId: z.string().uuid().optional(),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(4).optional(),
  title: z.string().min(2).optional(),
  userChainId: z.string().min(4).optional(),
});

export const assignParticipantRoleSchema = z.object({
  personnelId: z.string().uuid(),
  shipmentId: z.string().uuid().optional(),
  role: participantRoleSchema,
  permissions: z.array(participantPermissionSchema).default([]),
  assignedBy: z.string().uuid(),
});

const deviceTypeSchema = z
  .string()
  .refine((value): value is DeviceType => deviceTypeSet.has(value as DeviceType), {
    message: "Invalid device type",
  });

const temperatureBandSchema = z.object({
  minCelsius: z.number(),
  maxCelsius: z.number(),
});

const humidityBandSchema = z.object({
  minRelativeHumidity: z.number(),
  maxRelativeHumidity: z.number(),
});

export const slaPolicySchema = z
  .object({
    temperature: temperatureBandSchema,
    maxExcursionSec: z.number().nonnegative(),
    criticalDeltaCelsius: z.number().nonnegative().optional(),
    humidity: humidityBandSchema.optional(),
  })
  .refine(
    (value) => value.temperature.minCelsius < value.temperature.maxCelsius,
    "Temperature min must be less than max",
  );

const facilityReferenceSchema = z.object({
  companyId: z.string().uuid(),
  branchId: z.string().uuid(),
  code: z.string().min(1),
  name: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
});

const routeLegSchema = z.object({
  sequence: z.number().int().nonnegative(),
  from: facilityReferenceSchema,
  to: facilityReferenceSchema,
  plannedDepartAt: z.number().optional(),
  plannedArriveAt: z.number().optional(),
  mode: z.enum(["road", "air", "sea", "rail"]).optional(),
});

export const shipmentRouteSchema = z.object({
  routeId: z.string().min(1),
  origin: facilityReferenceSchema,
  destination: facilityReferenceSchema,
  legs: z.array(routeLegSchema),
  expectedDepartAt: z.number().optional(),
  expectedArriveAt: z.number().optional(),
});

const permissionSetSchema = z
  .record(z.string(), z.boolean())
  .superRefine((record, ctx) => {
    for (const key of Object.keys(record)) {
      if (key === "readShipment") continue;
      if (!permissionSet.has(key as ParticipantPermission)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Invalid permission key: ${key}`,
        });
      }
    }
  })
  .transform((record) => ({
    ...record,
    readShipment: true,
  }));

const grantedParticipantSchema = z.object({
  participantId: z.string().min(1),
  userChainId: z.string().min(1),
  role: participantRoleSchema,
  permissions: permissionSetSchema.default({ readShipment: true }),
  companyId: z.string().uuid(),
  branchId: z.string().uuid().optional(),
  personnelId: z.string().uuid().optional(),
  displayName: z.string().optional(),
});

const deviceBindingSchema = z.object({
  deviceId: z.string().min(1),
  deviceType: deviceTypeSchema,
  telemetryChainId: z.string().optional(),
  calibrationHash: z.string().optional(),
  label: z.string().optional(),
  boundAt: z.number().nonnegative(),
  boundBy: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
});

export const createShipmentSchema = z.object({
  companyId: z.string().uuid(),
  originBranchId: z.string().uuid(),
  sku: z.string().min(1),
  lot: z.string().min(1),
  route: shipmentRouteSchema,
  sla: slaPolicySchema,
  createdBy: z.string().uuid(),
  plannedDeparture: z.number().optional(),
  plannedArrival: z.number().optional(),
});

export const grantParticipantsSchema = z.object({
  shipmentId: z.string().uuid(),
  grantedBy: z.string().uuid(),
  participants: z.array(grantedParticipantSchema).min(1),
});

export const bindDevicesSchema = z
  .object({
    shipmentId: z.string().uuid(),
    boundBy: z.string().uuid().optional(),
    devices: z.array(deviceBindingSchema).min(1),
  })
  .superRefine((payload, ctx) => {
    payload.devices.forEach((device, index) => {
      if (!device.boundBy && !payload.boundBy) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Missing boundBy for device binding",
          path: ["devices", index, "boundBy"],
        });
      }
    });
  });

export const complianceSnapshotSchema = z.object({
  totalExcursionSec: z.number().nonnegative(),
  criticalEvents: z
    .array(
      z.object({
        code: z.string().min(1),
        occurredAt: z.number().nonnegative(),
        note: z.string().optional(),
      }),
    )
    .default([]),
  qualityScore: z.number().min(0).max(100),
});

export const handoverSchema = z.object({
  shipmentId: z.string().uuid(),
  fromParticipantId: z.string().min(1),
  toParticipantId: z.string().min(1),
  performedBy: z.string().uuid(),
  custodyEvidenceHash: z.string().optional(),
  notedIssues: z.string().optional(),
  performedAt: z.number().optional(),
});

export const finalizeShipmentSchema = z
  .object({
    shipmentId: z.string().uuid(),
    performedBy: z.string().uuid(),
    outcome: z.enum(["accepted", "rejected"]),
    reason: z.string().optional(),
    qualityScore: z.number().min(0).max(100).optional(),
    compliance: complianceSnapshotSchema.optional(),
    deliveredAt: z.number().optional(),
    performedAt: z.number().optional(),
  })
  .superRefine((payload, ctx) => {
    if (!payload.qualityScore && !payload.compliance) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide either qualityScore or compliance snapshot",
        path: ["qualityScore"],
      });
    }
  });

export type CreateShipmentFormData = z.infer<typeof createShipmentSchema>;
export type GrantParticipantsFormData = z.infer<typeof grantParticipantsSchema>;
export type BindDevicesFormData = z.infer<typeof bindDevicesSchema>;
export type ComplianceSnapshotFormData = z.infer<typeof complianceSnapshotSchema>;
export type HandoverFormData = z.infer<typeof handoverSchema>;
export type FinalizeShipmentFormData = z.infer<typeof finalizeShipmentSchema>;
export type ShipmentRouteFormData = z.infer<typeof shipmentRouteSchema>;
export type SlaPolicyFormData = z.infer<typeof slaPolicySchema>;
export type CompanyProfileFormData = z.infer<typeof companyProfileSchema>;
export type BranchProfileFormData = z.infer<typeof branchProfileSchema>;
export type InvitePersonnelFormData = z.infer<typeof invitePersonnelSchema>;
export type AssignParticipantRoleFormData = z.infer<typeof assignParticipantRoleSchema>;
