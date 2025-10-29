/**
 * Linera domain schema for the cold chain trace & audit proof-of-concept.
 * These types describe the planned payloads shared across the app chain,
 * shipment microchains, and participant user chains in wave 1.
 */

export const PARTICIPANT_ROLES = [
  "shipper",
  "carrier",
  "warehouse",
  "distributor",
  "retailer",
  "auditor",
] as const;

export type ParticipantRole = (typeof PARTICIPANT_ROLES)[number];

export const PARTICIPANT_PERMISSIONS = [
  "recordTelemetry",
  "acknowledgeAlert",
  "transferCustody",
  "finalizeShipment",
  "bindDevice",
  "updateSla",
] as const;

export type ParticipantPermission = (typeof PARTICIPANT_PERMISSIONS)[number];

export type PermissionSet = Partial<Record<ParticipantPermission, boolean>> & {
  // A participant always has read access to shipments they are granted on.
  readShipment?: true;
};

export type GrantedParticipant = {
  participantId: string; // Reference to personnel or organizational entity.
  userChainId: string;
  role: ParticipantRole;
  permissions: PermissionSet;
  companyId: string;
  branchId?: string;
  personnelId?: string;
  displayName?: string;
};

export type ParticipantGrantRecord = GrantedParticipant & {
  grantedAt: number;
  grantedBy: string;
};

export const DEVICE_TYPES = [
  "temp_probe",
  "humidity_sensor",
  "door_sensor",
  "gps_tracker",
  "gateway",
] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];

export type DeviceBinding = {
  deviceId: string;
  deviceType: DeviceType;
  telemetryChainId?: string;
  calibrationHash?: string;
  label?: string;
  boundAt: number;
  boundBy?: string;
  branchId?: string;
};

export type TemperatureBand = {
  minCelsius: number;
  maxCelsius: number;
};

export type HumidityBand = {
  minRelativeHumidity: number;
  maxRelativeHumidity: number;
};

export type SlaPolicy = {
  temperature: TemperatureBand;
  maxExcursionSec: number;
  criticalDeltaCelsius?: number;
  humidity?: HumidityBand;
};

export type CompanyProfile = {
  id: string;
  name: string;
  legalName?: string;
  registryNumber?: string;
  timezone?: string;
  contactEmail?: string;
  contactPhone?: string;
  metadata?: Record<string, unknown>;
};

export type BranchAddress = {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
  lat?: number;
  lon?: number;
};

export type BranchProfile = {
  id: string;
  companyId: string;
  code: string;
  name: string;
  timezone?: string;
  address?: BranchAddress;
  contactEmail?: string;
  contactPhone?: string;
  metadata?: Record<string, unknown>;
};

export type PersonnelProfile = {
  id: string;
  companyId: string;
  branchId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  active: boolean;
  userChainId?: string;
  metadata?: Record<string, unknown>;
};

export type PersonnelAssignment = {
  id: string;
  personnelId: string;
  shipmentId?: string;
  role: ParticipantRole;
  permissions: PermissionSet;
  assignedAt: number;
};

export type FacilityReference = {
  companyId: string;
  branchId: string;
  code: string;
  name?: string;
  lat?: number;
  lon?: number;
};

export type RouteLeg = {
  sequence: number;
  from: FacilityReference;
  to: FacilityReference;
  plannedDepartAt?: number;
  plannedArriveAt?: number;
  mode?: "road" | "air" | "sea" | "rail";
};

export type ShipmentRoute = {
  routeId: string;
  origin: FacilityReference;
  destination: FacilityReference;
  legs: RouteLeg[];
  expectedDepartAt?: number;
  expectedArriveAt?: number;
};

export type ShipmentCreatedEvent = {
  type: "ShipmentCreated";
  shipmentId: string;
  companyId: string;
  originBranchId: string;
  createdBy: string;
  sku: string;
  lot: string;
  route: ShipmentRoute;
  sla: SlaPolicy;
  ts: number;
};

export type ParticipantsGrantedEvent = {
  type: "ParticipantsGranted";
  shipmentId: string;
  companyId: string;
  grantedBy: string;
  ts: number;
  participants: GrantedParticipant[];
};

export type DevicesBoundEvent = {
  type: "DevicesBound";
  shipmentId: string;
  bindings: DeviceBinding[];
  ts: number;
};

export type ComplianceSnapshot = {
  totalExcursionSec: number;
  criticalEvents: Array<{
    code: string;
    occurredAt: number;
    note?: string;
  }>;
  qualityScore: number;
};

export type CustodyTransferRecord = {
  shipmentId: string;
  fromParticipantId: string;
  toParticipantId: string;
  performedBy: string;
  performedAt: number;
  evidenceHash?: string;
  notedIssues?: string;
};

export type ShipmentFinalization = {
  shipmentId: string;
  performedBy: string;
  performedAt: number;
  outcome: "accepted" | "rejected";
  reason?: string;
  qualityScore?: number;
  compliance?: ComplianceSnapshot;
};

export type ShipmentState = {
  shipmentId: string;
  companyId: string;
  originBranchId: string;
  sku: string;
  lot: string;
  route: ShipmentRoute;
  sla: SlaPolicy;
  status: "planning" | "in_transit" | "finalized" | "rejected";
  deliveredAt?: number;
  finalizedAt?: number;
  finalizedBy?: string;
  finalOutcome?: "accepted" | "rejected";
  participants: ParticipantGrantRecord[];
  devices: DeviceBinding[];
  compliance: ComplianceSnapshot;
  custodyTransfers: CustodyTransferRecord[];
};

export type ShipmentEvent =
  | ShipmentCreatedEvent
  | ParticipantsGrantedEvent
  | DevicesBoundEvent;
