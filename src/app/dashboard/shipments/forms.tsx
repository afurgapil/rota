"use client";

import React from "react";
import { useFormStatus } from "react-dom";
import {
  initialFormState,
  submitCreateShipment,
  submitGrantParticipant,
  submitBindDevice,
  submitHandover,
  submitFinalizeShipment,
  type FormState,
} from "./actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="inline-flex items-center justify-center rounded-md bg-rota-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-rota-violet disabled:cursor-not-allowed disabled:opacity-60"
      disabled={pending}
    >
      {pending ? "Processing..." : label}
    </button>
  );
}

function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle") return null;

  const tone =
    state.status === "success"
      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
      : "bg-rose-100 text-rose-700 border-rose-200";

  return (
    <p className={`rounded-md border px-3 py-2 text-sm ${tone}`}>
      {state.message}
    </p>
  );
}

export function CreateShipmentForm() {
  const [state, formAction] = React.useActionState(
    submitCreateShipment,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-6 text-black">
      <div className="grid gap-2">
        <label className="text-sm font-medium">Company ID</label>
        <input
          name="companyId"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="UUID"
          required
        />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Origin Branch ID</label>
          <input
            name="originBranchId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Destination Branch ID</label>
          <input
            name="destinationBranchId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">SKU</label>
          <input
            name="sku"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Product Code"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Lot</label>
          <input
            name="lot"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Lot Number"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Created By (Personnel ID)</label>
          <input
            name="createdBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personnel UUID"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Planned Departure (ISO datetime)</label>
          <input
            type="datetime-local"
            name="plannedDeparture"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Planned Arrival (ISO datetime)</label>
          <input
            type="datetime-local"
            name="plannedArrival"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Origin Code</label>
          <input
            name="originCode"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="DEP-001"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Destination Code</label>
          <input
            name="destinationCode"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="DEP-002"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Origin Name</label>
          <input
            name="originName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Cold Storage - Istanbul"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Destination Name</label>
          <input
            name="destinationName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Market Chain - Ankara"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Temperature Min (°C)</label>
          <input
            type="number"
            step="0.1"
            name="temperatureMin"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Temperature Max (°C)</label>
          <input
            type="number"
            step="0.1"
            name="temperatureMax"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Max Excursion Duration (s)</label>
          <input
            type="number"
            name="maxExcursionSec"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Critical Delta (°C)</label>
          <input
            type="number"
            step="0.1"
            name="criticalDelta"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Leg Transport Mode</label>
          <input
            name="legMode"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="road | air | sea | rail"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Humidity Min (%)</label>
          <input
            type="number"
            step="0.1"
            name="humidityMin"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Humidity Max (%)</label>
          <input
            type="number"
            step="0.1"
            name="humidityMax"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Create Shipment" />
    </form>
  );
}

export function ParticipantGrantForm({ shipmentId }: { shipmentId: string }) {
  const [state, formAction] = React.useActionState(
    submitGrantParticipant,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-neutral-200 p-6 text-black">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Authorizing Personnel ID</label>
          <input
            name="grantedBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personnel UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Participant Key</label>
          <input
            name="participantId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="participant-key"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">User Chain ID</label>
          <input
            name="userChainId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="mc_user_chain"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Role</label>
          <input
            name="role"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="shipper | carrier | warehouse..."
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Display Name</label>
          <input
            name="displayName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Logistics Partner Inc."
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Participant Company ID</label>
          <input
            name="participantCompanyId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Participant Branch ID</label>
          <input
            name="participantBranchId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Personnel ID</label>
          <input
            name="personnelId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Permissions (comma-separated)</label>
        <input
          name="permissions"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="recordTelemetry,transferCustody,bindDevice"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Authorize Participant" />
    </form>
  );
}

export function DeviceBindingForm({ shipmentId }: { shipmentId: string }) {
  const [state, formAction] = React.useActionState(
    submitBindDevice,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-neutral-200 p-6 text-black">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Device ID</label>
          <input
            name="deviceId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="device-001"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Device Type</label>
          <input
            name="deviceType"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="temp_probe | humidity_sensor..."
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Bound By (Personnel ID)</label>
          <input
            name="boundBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personnel UUID"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Telemetry Chain ID</label>
          <input
            name="telemetryChainId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="chain-temp-001"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Calibration Hash</label>
          <input
            name="calibrationHash"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="hash"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Device Label</label>
          <input
            name="deviceLabel"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Trailer #12"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Device Branch ID</label>
          <input
            name="deviceBranchId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="UUID"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Binding Timestamp</label>
          <input
            type="datetime-local"
            name="boundAt"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Bind Device" />
    </form>
  );
}

export function CustodyHandoverForm({ shipmentId }: { shipmentId: string }) {
  const [state, formAction] = React.useActionState(
    submitHandover,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-neutral-200 p-6 text-black">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">From Participant</label>
          <input
            name="fromParticipantId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="participant-key"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">To Participant</label>
          <input
            name="toParticipantId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="participant-key"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Performed By (Personnel ID)</label>
          <input
            name="handoverPerformedBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personel UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Handover Timestamp</label>
          <input
            type="datetime-local"
            name="handoverPerformedAt"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Evidence Hash</label>
        <input
          name="custodyEvidenceHash"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="IPFS/Hash"
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Notes</label>
        <textarea
          name="handoverIssues"
          className="min-h-[90px] rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Seal check, temperature notes, etc."
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Record Handover" />
    </form>
  );
}

export function FinalizeShipmentForm({ shipmentId }: { shipmentId: string }) {
  const [state, formAction] = React.useActionState(
    submitFinalizeShipment,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-neutral-200 p-6 text-black">
      <input type="hidden" name="shipmentId" value={shipmentId} />
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Finalized By (Personnel ID)</label>
          <input
            name="finalizedBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personel UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Outcome</label>
          <select
            name="finalOutcome"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            defaultValue="accepted"
            required
          >
            <option value="accepted">accepted</option>
            <option value="rejected">rejected</option>
          </select>
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Quality Score (0-100)</label>
          <input
            type="number"
            name="qualityScore"
            min={0}
            max={100}
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Finalized At</label>
          <input
            type="datetime-local"
            name="finalizedAt"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Delivered At</label>
          <input
            type="datetime-local"
            name="deliveredAt"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Reason</label>
        <textarea
          name="finalReason"
          className="min-h-[90px] rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Reason for automated decision"
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Compliance JSON (optional)</label>
        <textarea
          name="complianceJson"
          className="min-h-[120px] rounded-md border border-neutral-200 px-3 py-2 font-mono text-xs"
          placeholder='{"totalExcursionSec":0,"criticalEvents":[],"qualityScore":97}'
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Finalize Shipment" />
    </form>
  );
}
