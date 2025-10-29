import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { getServiceRoleClient } from "@/lib/supabase-admin";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CreateCompanyForm,
  RegisterBranchForm,
  InvitePersonnelForm,
  AssignParticipantRoleForm,
} from "./forms";

type CompanyRow = {
  id: string;
  name: string;
  legal_name: string | null;
  registry_number: string | null;
  timezone: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string;
};

type BranchRow = {
  id: string;
  company_id: string;
  code: string;
  name: string;
  city: string | null;
  country: string | null;
  timezone: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  created_at: string;
};

type PersonnelRow = {
  id: string;
  company_id: string;
  branch_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  title: string | null;
  active: boolean;
  user_chain_id: string | null;
  created_at: string;
};

type AssignmentRow = {
  personnel_id: string;
  participant_role: string;
  shipment_id: string | null;
  permissions: Record<string, boolean>;
  assigned_at: string;
};

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}

function formatPermissions(permissions: Record<string, boolean>) {
  const keys = Object.keys(permissions).filter((key) => permissions[key]);
  return keys.length > 0 ? keys.join(", ") : "—";
}

export default async function OrganizationsPage() {
  const account = await getActiveAccountFromCookies();
  if (!account) {
    redirect("/");
  }

  const client = getServiceRoleClient();

  const [{ data: companies }, { data: branches }, { data: personnel }, { data: assignments }] =
    await Promise.all([
      client
        .from("companies")
        .select("id, name, legal_name, registry_number, timezone, contact_email, contact_phone, created_at")
        .order("created_at", { ascending: false }),
      client
        .from("company_branches")
        .select(
          "id, company_id, code, name, city, country, timezone, contact_email, contact_phone, created_at",
        )
        .order("created_at", { ascending: false }),
      client
        .from("personnel")
        .select(
          "id, company_id, branch_id, first_name, last_name, email, phone, title, active, user_chain_id, created_at",
        )
        .order("created_at", { ascending: false }),
      client
        .from("personnel_assignments")
        .select("personnel_id, participant_role, shipment_id, permissions, assigned_at")
        .order("assigned_at", { ascending: false }),
    ]);

  const companiesList = (companies ?? []) as CompanyRow[];
  const branchesList = (branches ?? []) as BranchRow[];
  const personnelList = (personnel ?? []) as PersonnelRow[];
  const assignmentsList = (assignments ?? []) as AssignmentRow[];

  return (
    <div className="min-h-screen bg-neutral-50 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900">Organization Management</h1>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600">
              Manage company, branch, and personnel records. These entries seed role assignments and permission controls for Linera microchains.
            </p>
          </div>
          <div className="flex items-center gap-4">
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
              View shipments
            </Link>
          </div>
        </div>

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Companies
              </CardTitle>
              <CardDescription>
                Manufacturers and logistics partners stored in Supabase.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {companiesList.length === 0 ? (
                  <p className="text-neutral-500">No companies have been captured yet.</p>
                ) : (
                  companiesList.map((company) => (
                    <div key={company.id} className="rounded-lg border border-neutral-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-neutral-900">{company.name}</span>
                        <Badge variant="outline">ID: {company.id.slice(0, 8)}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Registry: {company.registry_number ?? "—"} · Time zone:{" "}
                        {company.timezone ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Contact: {company.contact_email ?? "—"} / {company.contact_phone ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">Created: {formatDate(company.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-neutral-900">New company</h3>
                <p className="mb-4 mt-1 text-xs text-neutral-500">
                  Add a fresh organization record to Supabase.
                </p>
                <CreateCompanyForm />
              </div>
            </CardContent>
          </Card>

          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Branches & Facilities
              </CardTitle>
              <CardDescription>
                Warehouse, distribution, and retail locations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {branchesList.length === 0 ? (
                  <p className="text-neutral-500">No branches have been captured yet.</p>
                ) : (
                  branchesList.map((branch) => (
                    <div key={branch.id} className="rounded-lg border border-neutral-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-neutral-900">{branch.name}</span>
                        <Badge variant="outline">{branch.code}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Company: {branch.company_id} · Location: {branch.city ?? "—"}/{branch.country ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Contact: {branch.contact_email ?? "—"} / {branch.contact_phone ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">Created: {formatDate(branch.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-neutral-900">New branch</h3>
                <p className="mb-4 mt-1 text-xs text-neutral-500">
                  Register a facility linked to the company code.
                </p>
                <RegisterBranchForm />
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Personnel
              </CardTitle>
              <CardDescription>
                Registered users with their roles and user-chain identifiers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {personnelList.length === 0 ? (
                  <p className="text-neutral-500">No personnel have been captured yet.</p>
                ) : (
                  personnelList.map((person) => (
                    <div key={person.id} className="rounded-lg border border-neutral-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-neutral-900">
                          {person.first_name} {person.last_name}
                        </span>
                        <Badge variant={person.active ? "outline" : "secondary"}>
                          {person.active ? "Aktif" : "Pasif"}
                        </Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Company: {person.company_id} · Branch: {person.branch_id ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Contact: {person.email} / {person.phone ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        User chain: {person.user_chain_id ?? "—"} · Title: {person.title ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">Created: {formatDate(person.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-neutral-900">Invite personnel</h3>
                <p className="mb-4 mt-1 text-xs text-neutral-500">
                  Enrol a team member into Supabase.
                </p>
                <InvitePersonnelForm />
              </div>
            </CardContent>
          </Card>

          <Card className="border-neutral-200 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-neutral-900">
                Role Assignments
              </CardTitle>
              <CardDescription>
                Shipment-level permission records.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 text-sm text-neutral-700">
                {assignmentsList.length === 0 ? (
                  <p className="text-neutral-500">No role assignments logged yet.</p>
                ) : (
                  assignmentsList.map((assignment, index) => (
                    <div key={`${assignment.personnel_id}-${index}`} className="rounded-lg border border-neutral-200 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-neutral-900">
                          Personel: {assignment.personnel_id}
                        </span>
                        <Badge variant="outline">{assignment.participant_role}</Badge>
                      </div>
                      <p className="text-xs text-neutral-500">
                        Sevkiyat: {assignment.shipment_id ?? "—"}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Yetkiler: {formatPermissions(assignment.permissions)}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Assigned: {formatDate(assignment.assigned_at)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <div className="rounded-xl border border-neutral-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-neutral-900">Assign role</h3>
                <p className="mb-4 mt-1 text-xs text-neutral-500">
                  Grant a personnel record access to a shipment microchain.
                </p>
                <AssignParticipantRoleForm />
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
