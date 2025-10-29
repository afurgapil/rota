"use client";

import React from "react";
import { useFormStatus } from "react-dom";
import {
  initialFormState,
  submitCreateCompany,
  submitRegisterBranch,
  submitInvitePersonnel,
  submitAssignParticipantRole,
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

export function CreateCompanyForm() {
  const [state, formAction] = React.useActionState(
    submitCreateCompany,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 text-black">
      <div className="grid gap-2">
        <label className="text-sm font-medium">Company Name *</label>
        <input
          name="companyName"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Cold Chain Inc."
          required
        />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Legal Name</label>
          <input
            name="companyLegalName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Cold Chain Logistics Limited"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Tax / Registration No</label>
          <input
            name="companyRegistryNumber"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="1234567890"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Time Zone</label>
          <input
            name="companyTimezone"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Europe/Istanbul"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Contact Phone</label>
          <input
            name="companyPhone"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="+90 555 444 33 22"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Contact Email</label>
        <input
          name="companyEmail"
          type="email"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="operations@example.com"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Save Company" />
    </form>
  );
}

export function RegisterBranchForm() {
  const [state, formAction] = React.useActionState(
    submitRegisterBranch,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 text-black">
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Company ID *</label>
          <input
            name="branchCompanyId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Company UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Branch Code *</label>
          <input
            name="branchCode"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm uppercase"
            placeholder="DEP-01"
            required
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Branch Name *</label>
        <input
          name="branchName"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Istanbul Cold Storage"
          required
        />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Time Zone</label>
          <input
            name="branchTimezone"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Europe/Istanbul"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Contact Email</label>
          <input
            name="branchEmail"
            type="email"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="warehouse@example.com"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Contact Phone</label>
          <input
            name="branchPhone"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="+90 212 000 00 00"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Country *</label>
          <input
            name="branchCountry"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Turkey"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Address Line 1 *</label>
          <input
            name="branchAddressLine1"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Industrial District"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Address Line 2</label>
          <input
            name="branchAddressLine2"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="3rd Street No:12"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">City *</label>
          <input
            name="branchCity"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Istanbul"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">State / Region</label>
          <input
            name="branchState"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Marmara"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Postal Code</label>
          <input
            name="branchPostalCode"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="34000"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Latitude</label>
          <input
            name="branchLat"
            type="number"
            step="0.000001"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Longitude</label>
          <input
            name="branchLon"
            type="number"
            step="0.000001"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Save Branch" />
    </form>
  );
}

export function InvitePersonnelForm() {
  const [state, formAction] = React.useActionState(
    submitInvitePersonnel,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 text-black">
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Company ID *</label>
          <input
            name="personnelCompanyId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Company UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Branch ID</label>
          <input
            name="personnelBranchId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Branch UUID"
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">First Name *</label>
          <input
            name="personnelFirstName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Jane"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Last Name *</label>
          <input
            name="personnelLastName"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Doe"
            required
          />
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Email *</label>
          <input
            name="personnelEmail"
            type="email"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="jane@example.com"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Phone</label>
          <input
            name="personnelPhone"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="+90 533 000 00 00"
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Title</label>
        <input
          name="personnelTitle"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Operations Manager"
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">User Chain ID</label>
        <input
          name="personnelUserChainId"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="user-chain-123"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Invite Personnel" />
    </form>
  );
}

export function AssignParticipantRoleForm() {
  const [state, formAction] = React.useActionState(
    submitAssignParticipantRole,
    initialFormState
  );

  return (
    <form action={formAction} className="grid gap-4 text-black">
      <div className="grid gap-2 md:grid-cols-3">
        <div className="grid gap-2">
          <label className="text-sm font-medium">Personnel ID *</label>
          <input
            name="assignmentPersonnelId"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personnel UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Assigned By Personnel ID *</label>
          <input
            name="assignmentAssignedBy"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="Personnel UUID"
            required
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">Role *</label>
          <input
            name="assignmentRole"
            className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            placeholder="shipper | carrier | warehouse..."
            required
          />
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Shipment ID</label>
        <input
          name="assignmentShipmentId"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="Shipment UUID"
        />
      </div>
      <div className="grid gap-2">
        <label className="text-sm font-medium">Permissions (comma-separated)</label>
        <input
          name="assignmentPermissions"
          className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
          placeholder="recordTelemetry,transferCustody,bindDevice"
        />
      </div>
      <FormMessage state={state} />
      <SubmitButton label="Save Role Assignment" />
    </form>
  );
}
