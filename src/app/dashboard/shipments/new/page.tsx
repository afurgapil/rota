import Link from "next/link";
import { redirect } from "next/navigation";
import { getActiveAccountFromCookies } from "@/lib/demo-auth";
import { CreateShipmentForm } from "../forms";

export default async function NewShipmentPage() {
  const account = await getActiveAccountFromCookies();

  if (!account) {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-neutral-50 pb-16">
      <div className="container mx-auto px-4 py-12 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-neutral-900">
              Create New Shipment
            </h1>
            <p className="mt-2 text-sm text-neutral-600 max-w-2xl">
              Capture company, branch, and SLA parameters to plan a new microchain shipment. You can add participants and bind devices from the shipment detail screen after creation.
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

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <CreateShipmentForm />
        </div>
      </div>
    </div>
  );
}
