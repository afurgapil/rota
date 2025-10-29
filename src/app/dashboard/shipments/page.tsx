import Link from "next/link";
import { redirect } from "next/navigation";
import clsx from "clsx";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { getServiceRoleClient } from "@/lib/supabase-admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ShipmentRow = {
  id: string;
  sku: string;
  lot: string;
  status: string;
  final_outcome: string | null;
  quality_score: number | null;
  created_at: string;
  company_id?: string;
  origin_branch_id?: string;
};

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString();
}

function formatStatus(status: string, finalOutcome: string | null) {
  if (status === "finalized" && finalOutcome) {
    return `${status} (${finalOutcome})`;
  }
  return status;
}

type SearchParams = {
  status?: string;
  company?: string;
  branch?: string;
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "planning", label: "Planning" },
  { value: "in_transit", label: "In Transit" },
  { value: "finalized", label: "Finalized" },
  { value: "rejected", label: "Rejected" },
] as const;

function buildHref({
  status,
  company,
  branch,
}: {
  status?: string;
  company?: string;
  branch?: string;
}) {
  const params = new URLSearchParams();
  if (status && status !== "all") params.set("status", status);
  if (company && company !== "all") params.set("company", company);
  if (branch && branch !== "all") params.set("branch", branch);
  const query = params.toString();
  return query ? `/dashboard/shipments?${query}` : "/dashboard/shipments";
}

type ShipmentsPageProps = {
  searchParams?: Promise<SearchParams>;
};

export default async function ShipmentsPage({
  searchParams,
}: ShipmentsPageProps) {
  const resolvedParams = (await searchParams) ?? {};
  const account = await getActiveAccountFromCookies();
  if (!account) {
    redirect("/");
  }

  const client = getServiceRoleClient();
  const { data, error } = await client
    .from("shipments")
    .select(
      "id, sku, lot, status, final_outcome, quality_score, created_at, company_id, origin_branch_id",
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Failed to fetch shipments:", error);
  }

  const shipments = (data ?? []) as ShipmentRow[];
  const statusFilter = resolvedParams.status ?? "all";
  const companyFilter = resolvedParams.company ?? "all";
  const branchFilter = resolvedParams.branch ?? "all";

  const filteredShipments = shipments.filter((shipment) => {
    const matchesStatus =
      statusFilter === "all" || shipment.status === statusFilter;
    const matchesCompany =
      companyFilter === "all" ||
      (shipment.company_id !== undefined && shipment.company_id === companyFilter);
    const matchesBranch =
      branchFilter === "all" ||
      (shipment.origin_branch_id !== undefined &&
        shipment.origin_branch_id === branchFilter);
    return matchesStatus && matchesCompany && matchesBranch;
  });

  const statusCounts = shipments.reduce<Record<string, number>>((acc, shipment) => {
    acc[shipment.status] = (acc[shipment.status] ?? 0) + 1;
    return acc;
  }, {});

  const uniqueCompanies = Array.from(
    new Set(
      shipments
        .map((shipment) => shipment.company_id)
        .filter((value): value is string => Boolean(value)),
    ),
  );

  const uniqueBranches = Array.from(
    new Set(
      shipments
        .filter((shipment) => {
          if (companyFilter === "all") return true;
          return shipment.company_id === companyFilter;
        })
        .map((shipment) => shipment.origin_branch_id)
        .filter((value): value is string => Boolean(value)),
    ),
  );

  return (
    <div className="min-h-screen bg-neutral-50 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900">Shipments</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Quick overview of shipments tracked on Linera microchains.
            </p>
          </div>
          <Link
            href="/dashboard/shipments/new"
            className="inline-flex items-center justify-center rounded-md bg-rota-blue px-4 py-2 text-sm font-medium text-white transition hover:bg-rota-violet"
          >
            New Shipment
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {STATUS_FILTERS.map((filter) => {
            const isActive =
              statusFilter === filter.value ||
              (statusFilter === undefined && filter.value === "all");
            const count =
              filter.value === "all"
                ? shipments.length
                : statusCounts[filter.value] ?? 0;
            return (
              <Link
                key={filter.value}
                href={buildHref({
                  status: filter.value,
                  company: companyFilter,
                  branch: branchFilter,
                })}
                className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition",
                  isActive
                    ? "border-rota-blue bg-rota-blue/10 text-rota-blue"
                    : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100",
                )}
              >
                {filter.label}
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-500">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-neutral-600">Company</span>
          <Link
            href={buildHref({ status: statusFilter, company: "all", branch: "all" })}
            className={clsx(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition",
              companyFilter === "all"
                ? "border-rota-blue bg-rota-blue/10 text-rota-blue"
                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100",
            )}
          >
            All
          </Link>
          {uniqueCompanies.map((companyId) => (
            <Link
              key={companyId}
              href={buildHref({
                status: statusFilter,
                company: companyId,
                branch: "all",
              })}
              className={clsx(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition",
                companyFilter === companyId
                  ? "border-rota-blue bg-rota-blue/10 text-rota-blue"
                  : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100",
              )}
            >
              {companyId}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-neutral-600">Branch</span>
          <Link
            href={buildHref({
              status: statusFilter,
              company: companyFilter,
              branch: "all",
            })}
            className={clsx(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition",
              branchFilter === "all"
                ? "border-rota-blue bg-rota-blue/10 text-rota-blue"
                : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100",
            )}
          >
            All
          </Link>
          {uniqueBranches.map((branchId) => (
            <Link
              key={branchId}
              href={buildHref({
                status: statusFilter,
                company: companyFilter,
                branch: branchId,
              })}
              className={clsx(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition",
                branchFilter === branchId
                  ? "border-rota-blue bg-rota-blue/10 text-rota-blue"
                  : "border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-100",
              )}
            >
              {branchId}
            </Link>
          ))}
        </div>

        <Card className="border-neutral-200 shadow-sm">
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-semibold text-neutral-900">
              Last 50 Shipments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-neutral-100">
              {filteredShipments.length === 0 ? (
                <div className="p-6 text-sm text-neutral-600">
                  No shipments recorded yet.
                </div>
              ) : (
                filteredShipments.map((shipment) => (
                  <Link
                    key={shipment.id}
                    href={`/dashboard/shipments/${shipment.id}`}
                    className="flex flex-col gap-2 p-6 transition hover:bg-neutral-50 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-neutral-900">
                        {shipment.sku}
                      </div>
                      <div className="text-xs text-neutral-500">
                        Lot: {shipment.lot} · {formatDate(shipment.created_at)}
                      </div>
                      <div className="text-xs text-neutral-400">
                        Company: {shipment.company_id ?? "—"} · Branch:{" "}
                        {shipment.origin_branch_id ?? "—"}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                      <Badge variant="outline" className="text-xs">
                        {formatStatus(shipment.status, shipment.final_outcome)}
                      </Badge>
                      {shipment.quality_score !== null ? (
                        <span className="text-xs font-medium text-neutral-700">
                          Quality Score: {shipment.quality_score}
                        </span>
                      ) : null}
                    </div>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
