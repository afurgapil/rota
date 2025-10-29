import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { getServiceRoleClient } from "@/lib/supabase-admin";
import {
  ParticipantGrantForm,
  DeviceBindingForm,
  CustodyHandoverForm,
  FinalizeShipmentForm,
} from "../forms";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ComplianceSnapshot, ShipmentRoute, SlaPolicy } from "@/lib/linera/types";

type ShipmentRecord = {
  id: string;
  company_id: string;
  origin_branch_id: string;
  created_by: string | null;
  sku: string;
  lot: string;
  route: ShipmentRoute;
  sla: SlaPolicy;
  status: string;
  planned_departure: string | null;
  planned_arrival: string | null;
  created_at: string;
  updated_at: string;
  final_outcome: string | null;
  finalized_by: string | null;
  finalized_at: string | null;
  finalization_reason: string | null;
  quality_score: number | null;
  compliance_snapshot: ComplianceSnapshot | null;
  delivered_at: string | null;
};

type ParticipantRow = {
  participant_key: string;
  user_chain_id: string;
  role: string;
  company_id: string;
  branch_id: string | null;
  personnel_id: string | null;
  display_name: string | null;
  permissions: Record<string, boolean>;
  granted_at: string;
};

type DeviceRow = {
  device_id: string;
  device_type: string;
  calibration_hash: string | null;
  telemetry_chain_id: string | null;
  bound_at: string;
  bound_by: string | null;
  label: string | null;
  branch_id: string | null;
};

type CustodyRow = {
  from_participant: string;
  to_participant: string;
  performed_by: string | null;
  performed_at: string;
  evidence_hash: string | null;
  noted_issues: string | null;
};

type TelemetryPoint = {
  timestamp: string;
  temperature: number;
  doorOpen: boolean;
  humidity: number;
};

type CorrectiveActionMock = {
  recordedAt: string;
  recordedBy: string;
  action: string;
  note?: string;
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "—";
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = (seconds / 3600).toFixed(1);
  return `${hours} hours`;
}

type ShipmentPageProps = {
  params: Promise<{ shipmentId: string }>;
};

export default async function ShipmentDetailPage({ params }: ShipmentPageProps) {
  const { shipmentId } = await params;
  const account = await getActiveAccountFromCookies();
  if (!account) {
    redirect("/");
  }

  const client = getServiceRoleClient();

  const { data: shipment, error } = await client
    .from("shipments")
    .select("*")
    .eq("id", shipmentId)
    .maybeSingle<ShipmentRecord>();

  if (error) {
    console.error("Failed to fetch shipment detail:", error);
  }

  if (!shipment) {
    notFound();
  }

  const { data: participantsData } = await client
    .from("shipment_participants")
    .select("*")
    .eq("shipment_id", shipmentId)
    .order("granted_at", { ascending: false });

  const { data: devicesData } = await client
    .from("shipment_devices")
    .select("*")
    .eq("shipment_id", shipmentId)
    .order("bound_at", { ascending: false });

  const { data: custodyData } = await client
    .from("shipment_custody_transfers")
    .select("*")
    .eq("shipment_id", shipmentId)
    .order("performed_at", { ascending: false });

  const participants = (participantsData ?? []) as ParticipantRow[];
  const devices = (devicesData ?? []) as DeviceRow[];
  const custodyTransfers = (custodyData ?? []) as CustodyRow[];

  const mockTelemetry: TelemetryPoint[] = [
    { timestamp: "2025-03-01T08:10:00Z", temperature: 4.1, humidity: 68, doorOpen: false },
    { timestamp: "2025-03-01T09:25:00Z", temperature: 3.8, humidity: 70, doorOpen: false },
    { timestamp: "2025-03-01T10:40:00Z", temperature: 6.2, humidity: 72, doorOpen: false },
    { timestamp: "2025-03-01T11:15:00Z", temperature: 7.4, humidity: 75, doorOpen: true },
    { timestamp: "2025-03-01T11:45:00Z", temperature: 5.3, humidity: 69, doorOpen: false },
  ];

  const mockCorrectiveActions: CorrectiveActionMock[] = [
    {
      recordedAt: "2025-03-01T11:50:00Z",
      recordedBy: "personnel-demo-1",
      action: "Door resealed and crate realigned",
      note: "Temperature returned to 5.3°C within 10 minutes.",
    },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="text-sm font-medium text-rota-blue hover:underline"
              >
                Back to dashboard
              </Link>
              <Link
                href="/dashboard/shipments"
                className="text-sm font-medium text-rota-blue hover:underline"
              >
                View all shipments
              </Link>
              <Badge variant="outline">
                {shipment.status}
                {shipment.final_outcome ? ` · ${shipment.final_outcome}` : ""}
              </Badge>
            </div>
            <h1 className="mt-3 text-3xl font-semibold text-neutral-900">
              {shipment.sku} · Lot {shipment.lot}
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Company: {shipment.company_id} · Origin branch:{" "}
              {shipment.origin_branch_id}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 text-sm text-neutral-600">
            <span>Created: {formatDate(shipment.created_at)}</span>
            <span>Planned departure: {formatDate(shipment.planned_departure)}</span>
            <span>Planned arrival: {formatDate(shipment.planned_arrival)}</span>
          </div>
        </div>

        <Card className="border-neutral-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-neutral-900">
              SLA & Route Overview
            </CardTitle>
            <CardDescription>
              Cold-chain tolerances and the planned route details.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-neutral-700">
            <div className="grid gap-2 md:grid-cols-2">
              <div>
                <h3 className="font-semibold text-neutral-900">Temperature Range</h3>
                <p>
                  {shipment.sla.temperature.minCelsius}°C –{" "}
                  {shipment.sla.temperature.maxCelsius}°C
                </p>
                <p className="text-neutral-500">
                  Max excursion duration: {formatDuration(shipment.sla.maxExcursionSec)}
                </p>
                {shipment.sla.criticalDeltaCelsius !== undefined ? (
                  <p className="text-neutral-500">
                    Critical delta: {shipment.sla.criticalDeltaCelsius}°C
                  </p>
                ) : null}
                {shipment.sla.humidity ? (
                  <p className="text-neutral-500">
                    Humidity band: {shipment.sla.humidity.minRelativeHumidity}% –{" "}
                    {shipment.sla.humidity.maxRelativeHumidity}%
                  </p>
                ) : null}
              </div>
              <div>
                <h3 className="font-semibold text-neutral-900">Route</h3>
                <p>
                  Origin: {shipment.route?.origin?.code} · Destination:{" "}
                  {shipment.route?.destination?.code}
                </p>
                <p className="text-neutral-500">
                  Total legs: {shipment.route?.legs?.length ?? 0}
                </p>
              </div>
            </div>
            <pre className="max-h-64 overflow-auto rounded-lg bg-neutral-100 p-4 text-xs text-neutral-700">
              {JSON.stringify(shipment.route, null, 2)}
            </pre>
          </CardContent>
        </Card>

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Participants
              </CardTitle>
              <CardDescription>
                Chain identities and personnel authorized to access this shipment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {participants.length === 0 ? (
                  <p className="text-neutral-500">No participants have been added yet.</p>
                ) : (
                  participants.map((participant) => (
                    <div
                      key={participant.participant_key}
                      className="rounded-lg border border-neutral-200 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-neutral-900">
                          {participant.display_name ?? participant.participant_key}
                        </span>
                        <Badge variant="outline">{participant.role}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        User chain: {participant.user_chain_id}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Permissions: {Object.keys(participant.permissions).join(", ")}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Granted: {formatDate(participant.granted_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <ParticipantGrantForm shipmentId={shipmentId} />
            </CardContent>
          </Card>

          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Bound Devices
              </CardTitle>
              <CardDescription>
                Telemetry sources and calibration records.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {devices.length === 0 ? (
                  <p className="text-neutral-500">No devices have been bound yet.</p>
                ) : (
                  devices.map((device) => (
                    <div
                      key={device.device_id}
                      className="rounded-lg border border-neutral-200 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-neutral-900">
                          {device.device_id}
                        </span>
                        <Badge variant="outline">{device.device_type}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Label: {device.label ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Bound at: {formatDate(device.bound_at)} · Personnel:{" "}
                        {device.bound_by ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Calibration: {device.calibration_hash ?? "—"}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <DeviceBindingForm shipmentId={shipmentId} />
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Custody Checkpoints
              </CardTitle>
              <CardDescription>
                Custody-transfer records and associated evidence hashes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-neutral-700">
              <div className="space-y-3">
                {custodyTransfers.length === 0 ? (
                  <p className="text-neutral-500">No custody transfers recorded yet.</p>
                ) : (
                  custodyTransfers.map((transfer, index) => (
                    <div
                      key={`${transfer.from_participant}-${transfer.to_participant}-${index}`}
                      className="rounded-lg border border-neutral-200 p-3"
                    >
                      <div className="flex items-center justify-between text-sm font-semibold text-neutral-900">
                        <span>{transfer.from_participant}</span>
                        <span className="text-neutral-400">&rarr;</span>
                        <span>{transfer.to_participant}</span>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Date: {formatDate(transfer.performed_at)} · Personnel:{" "}
                        {transfer.performed_by ?? "—"}
                      </p>
                      {transfer.evidence_hash ? (
                        <p className="text-xs text-neutral-500">
                          Evidence: {transfer.evidence_hash}
                        </p>
                      ) : null}
                      {transfer.noted_issues ? (
                        <p className="text-xs text-neutral-500">
                          Notes: {transfer.noted_issues}
                        </p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
              <CustodyHandoverForm shipmentId={shipmentId} />
            </CardContent>
          </Card>

          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Finalization
              </CardTitle>
              <CardDescription>
                Report the quality score and close out the shipment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-neutral-700">
              <div className="space-y-2">
                <p>
                  Final outcome:{" "}
                  <span className="font-semibold text-neutral-900">
                    {shipment.final_outcome ?? "—"}
                  </span>
                </p>
                <p>Quality score: {shipment.quality_score ?? "—"}</p>
                <p>Finalized at: {formatDate(shipment.finalized_at)}</p>
                <p>Reason: {shipment.finalization_reason ?? "—"}</p>
                <p>Delivered at: {formatDate(shipment.delivered_at)}</p>
              </div>
              {shipment.compliance_snapshot ? (
                <pre className="max-h-52 overflow-auto rounded-lg bg-neutral-100 p-4 text-xs text-neutral-700">
                  {JSON.stringify(shipment.compliance_snapshot, null, 2)}
                </pre>
              ) : null}
              <FinalizeShipmentForm shipmentId={shipmentId} />
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Live Telemetry (Mock)
              </CardTitle>
              <CardDescription>
                Sample temperature and door-state data for Wave 1; real IoT ingestion will replace this in a future wave.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-neutral-700">
              {mockTelemetry.map((point) => (
                <div
                  key={point.timestamp}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3"
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-mono text-neutral-500">
                      {formatDate(point.timestamp)}
                    </span>
                    <span className="font-semibold text-neutral-900">
                      {point.temperature.toFixed(1)}°C
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                      <Badge variant={point.doorOpen ? "destructive" : "outline"} className="text-xs">
                      {point.doorOpen ? "Door Open" : "Closed"}
                    </Badge>
                    <span className="text-xs text-neutral-500">
                      Humidity: {point.humidity}%
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Corrective Actions (Mock)
              </CardTitle>
              <CardDescription>
                Operator actions captured for demo purposes. The `recordCorrectiveAction` action will persist real entries later.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-neutral-700">
                {mockCorrectiveActions.length === 0 ? (
                <p className="text-neutral-500">No corrective actions logged yet.</p>
              ) : (
                mockCorrectiveActions.map((action, index) => (
                  <div
                    key={`${action.recordedAt}-${index}`}
                    className="rounded-lg border border-neutral-200 bg-white px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-neutral-900">
                        {action.action}
                      </span>
                      <span className="text-xs font-mono text-neutral-500">
                        {formatDate(action.recordedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Personnel: {action.recordedBy}
                    </p>
                    {action.note ? (
                      <p className="text-xs text-neutral-500">
                        Note: {action.note}
                      </p>
                    ) : null}
                  </div>
                ))
              )}
              <p className="text-xs italic text-neutral-400">
                Note: IoT alerts and manual actions will flow in automatically once Wave 2 integration is live.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
