import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { signOut } from "@/app/actions/auth";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LogOut,
  Mail,
  Shield,
  User,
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

  return (
    <div className="min-h-screen bg-linear-to-b from-neutral-50 via-white to-neutral-100 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-10">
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
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  Account status
                </p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  {currentStatus.label}
                </p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  Primary email
                </p>
                <p className="mt-2 text-sm font-medium">{account.email}</p>
              </div>
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-widest text-white/70">
                  Demo ID
                </p>
                <p className="mt-2 text-sm font-medium uppercase">
                  {shortId}
                </p>
              </div>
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
              <form
                action={
                  signOut as unknown as (formData: FormData) => Promise<void>
                }
              >
                <Button
                  variant="destructive"
                  type="submit"
                  className="w-full justify-between"
                >
                  Sign Out
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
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
              {[
                "Explore the dashboard features while your access is active.",
                "Reach out to our team if you need an extension or assistance.",
                "Submit feedback so we can tailor the full experience to you.",
                "Visit the contact page to connect directly with our specialists.",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-rota-emerald" />
                  <span>{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
