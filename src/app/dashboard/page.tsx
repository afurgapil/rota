import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { signOut } from "@/app/actions/auth";
import { getServiceRoleClient } from "@/lib/supabase-admin";
import {
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  Shield,
  User,
  Package,
  Plus,
  MessageCircle,
  AlertTriangle,
  Filter,
  Activity,
} from "lucide-react";

function formatDate(isoString: string) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function DashboardPage() {
  const account = await getActiveAccountFromCookies();

  if (!account) {
    redirect("/");
  }

  const expiresLabel = formatDate(account.expiresAt);
  const shortId = account.id.slice(0, 8).toUpperCase();
  const statusMeta = {
    active: {
      label: "Active",
      badgeClass:
        "border-emerald-200 bg-emerald-100 text-emerald-700",
      description: "Demo credentials are verified and ready to use.",
    },
    inactive: {
      label: "Inactive",
      badgeClass: "border-amber-200 bg-amber-100 text-amber-700",
      description: "Reactivate access to continue exploring the demo.",
    },
    expired: {
      label: "Expired",
      badgeClass: "border-rose-200 bg-rose-100 text-rose-700",
      description: "Generate a new session to regain access.",
    },
  } as const;
  const currentStatus = statusMeta[account.status];

  // Fetch live KPI and activity data
  const client = getServiceRoleClient();

  const [activeCountRes, inTransitCountRes, complianceIssuesRes, recentRes] = await Promise.all([
    client
      .from("shipments")
      .select("id", { count: "exact", head: true })
      .is("final_outcome", null),
    client
      .from("shipments")
      .select("id", { count: "exact", head: true })
      .not("planned_departure", "is", null)
      .is("delivered_at", null)
      .is("final_outcome", null),
    client
      .from("shipments")
      .select("id", { count: "exact", head: true })
      .or("final_outcome.eq.rejected,quality_score.lt.80"),
    client
      .from("shipments")
      .select(
        "id, updated_at, status, final_outcome, quality_score"
      )
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const activeShipmentsCount = activeCountRes.count ?? 0;
  const inTransitCount = inTransitCountRes.count ?? 0;
  const complianceIssuesCount = complianceIssuesRes.count ?? 0;
  const recentActivity = (recentRes.data ?? []).map((row: any) => {
    let action: string;
    if (row.final_outcome) {
      action = `Finalized: ${row.final_outcome}`;
    } else if (row.status) {
      action = `Status: ${row.status}`;
    } else {
      action = "Shipment updated";
    }
    return {
      id: row.id as string,
      action,
      timestamp: formatDate(row.updated_at as string),
    };
  });

  return (
    <div className="min-h-screen bg-linear-to-b from-neutral-50 via-white to-neutral-100 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-10">
        {/* Alert / Insights Banner */}
        {complianceIssuesCount > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5" />
                <div>
                  <p className="font-medium">Compliance insights</p>
                  <p className="text-sm text-amber-800/90">
                    {complianceIssuesCount} shipment{complianceIssuesCount === 1 ? "" : "s"} may require attention due to compliance or quality.
                  </p>
                </div>
              </div>
              <Button asChild variant="outline">
                <Link href="/dashboard/shipments?view=compliance_issues">Review now</Link>
              </Button>
            </div>
          </div>
        )}

        <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-rota-blue via-rota-violet to-rota-emerald text-white shadow-2xl">
          <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.65),_transparent_55%)]" />
          <div className="absolute right-[-10%] top-[-20%] hidden h-64 w-64 rounded-full bg-white/10 blur-3xl md:block" />
          <div className="relative z-10 px-8 py-10 sm:px-12">
            <div className="flex flex-wrap items-center gap-3 text-sm text-white/80">
              <Badge className="border-white/30 bg-white/10 text-white">
                Demo environment
              </Badge>
              <div className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Session secured
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-4">
                <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
                  Welcome back, {account.username}
                </h1>
                <p className="max-w-xl text-base text-white/80 md:text-lg">
                  Keep exploring the ROTA supply chain suite while your demo window stays open.
                </p>
              </div>
              <div className="rounded-2xl border border-white/30 bg-white/10 px-6 py-4 text-left backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  Access window
                </p>
                <p className="mt-1 flex items-center gap-2 text-lg font-semibold">
                  <Clock className="h-5 w-5" />
                  {expiresLabel}
                </p>
              </div>
            </div>
            {/* KPI Header Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  Active shipments
                </p>
                <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
                  <Package className="h-4 w-4" />
                  {activeShipmentsCount}
                </p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  In transit
                </p>
                <p className="mt-2 text-lg font-semibold">{inTransitCount}</p>
              </div>
              {complianceIssuesCount > 0 && (
                <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <p className="text-xs uppercase tracking-widest text-white/70">
                    Compliance issues
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-lg font-semibold">
                    <AlertTriangle className="h-4 w-4" />
                    {complianceIssuesCount}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="border-none bg-white/80 shadow-lg backdrop-blur lg:col-span-2">
            <CardHeader className="border-b border-neutral-100 pb-4">
              <CardTitle className="text-2xl font-semibold text-neutral-900">
                Demo account overview
              </CardTitle>
              <CardDescription>
                Key metadata for your temporary credentials
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-neutral-600">
                  Username
                </span>
                <div className="flex items-center gap-2 text-sm text-neutral-800">
                  <User className="h-4 w-4 text-rota-blue" />
                  {account.username}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-neutral-600">
                  Email
                </span>
                <div className="flex items-center gap-2 text-sm text-neutral-800">
                  <Mail className="h-4 w-4 text-rota-blue" />
                  {account.email}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-neutral-600">
                  Issued to
                </span>
                <div className="text-sm text-neutral-800">
                  {account.issuedTo || "Not specified"}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-neutral-600">
                  Expires
                </span>
                <div className="flex items-center gap-2 text-sm text-neutral-800">
                  <Clock className="h-4 w-4 text-rota-blue" />
                  {expiresLabel}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-neutral-600">
                  Status
                </span>
                <div className="space-y-1">
                  <Badge className={`w-fit ${currentStatus.badgeClass}`}>
                    {currentStatus.label}
                  </Badge>
                  <p className="text-xs text-neutral-500">
                    {currentStatus.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-linear-to-br from-white via-white to-rota-blue/10 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-neutral-900">
                Quick actions
              </CardTitle>
              <CardDescription>
                Manage your demo experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild variant="default" className="w-full justify-between">
                <Link href="/dashboard/shipments">
                  View shipments
                  <Package className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="default" className="w-full justify-between bg-rota-emerald hover:bg-rota-emerald/90">
                <Link href="/dashboard/shipments/new">
                  Create shipment
                  <Plus className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="default" className="w-full justify-between bg-rota-violet hover:bg-rota-violet/90 text-white">
                <Link href="/dashboard/organizations">
                  Manage organizations
                  <Shield className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="default" className="w-full justify-between bg-amber-500 hover:bg-amber-600 text-white">
                <Link href="/contact">
                  Contact support
                  <MessageCircle className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              
            </CardContent>
          </Card>

          {/* Saved Views */}
          <Card className="border-none bg-white/80 shadow-lg backdrop-blur lg:col-span-3">
            <CardHeader className="border-b border-neutral-100 pb-4">
              <CardTitle className="text-xl text-neutral-900 flex items-center gap-2">
                <Filter className="h-5 w-5 text-rota-blue" /> Saved views
              </CardTitle>
              <CardDescription>
                Jump into common filtered views for shipments
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 pt-6">
              <Button asChild variant="outline">
                <Link href="/dashboard/shipments?status=delayed">Delayed</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/shipments?status=in_transit">In transit</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/shipments?status=pending_compliance">Pending compliance</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/shipments?status=delivered">Delivered</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Search and Recent Activity */}
          <Card className="border-none bg-white/80 shadow-lg backdrop-blur lg:col-span-3">
            <CardHeader className="border-b border-neutral-100 pb-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <CardTitle className="text-xl text-neutral-900 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-rota-blue" /> Recent activity
                  </CardTitle>
                  <CardDescription>Latest changes across shipments and organizations</CardDescription>
                </div>
                <form method="GET" action="/dashboard/shipments" className="flex items-center gap-2">
                  <Input name="q" placeholder="Search shipments by ID or reference" className="w-72" />
                  <Button type="submit" variant="default">Search</Button>
                </form>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-neutral-100 text-neutral-700">{item.id.slice(0,8).toUpperCase()}</Badge>
                    <span className="text-neutral-800">{item.action}</span>
                  </div>
                  <span className="text-xs text-neutral-500">{item.timestamp}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none bg-white/80 shadow-lg backdrop-blur lg:col-span-3">
            <CardHeader className="border-b border-neutral-100 pb-4">
              <CardTitle className="text-xl text-neutral-900">
                Next steps
              </CardTitle>
              <CardDescription>
                Make the most of your time-limited demo access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {/* Onboarding checklist */}
              {[
                { label: "Create your first shipment", done: false },
                { label: "Add an organization", done: false },
                { label: "Review a saved view", done: false },
                { label: "Resolve a compliance action", done: false },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3 text-sm text-neutral-700">
                  <CheckCircle2 className={`mt-0.5 h-4 w-4 ${item.done ? "text-rota-emerald" : "text-neutral-300"}`} />
                  <span className={`${item.done ? "" : "opacity-80"}`}>{item.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
