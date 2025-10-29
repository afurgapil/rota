import { type ComplianceSnapshot, type SlaPolicy } from "./types";

export type ExcursionMetrics = {
  totalExcursionSec?: number;
  criticalEvents?: Array<{
    code: string;
    occurredAt: number;
    note?: string;
  }>;
  manualQuality?: number | null;
};

export type ComplianceEstimationInput = ExcursionMetrics & {
  sla: SlaPolicy;
};

const DEFAULT_WARNING_RATIO = 0.4;
const DEFAULT_REJECTION_RATIO = 1;

export function estimateComplianceSnapshot({
  sla,
  totalExcursionSec = 0,
  criticalEvents = [],
  manualQuality,
}: ComplianceEstimationInput): ComplianceSnapshot {
  const normalizedExcursion = Math.max(0, totalExcursionSec);
  const excursionRatio =
    sla.maxExcursionSec > 0 ? normalizedExcursion / sla.maxExcursionSec : 0;

  const hasCriticalEvents = criticalEvents.length > 0;

  let computedQuality = 100;

  if (hasCriticalEvents) {
    computedQuality = Math.min(computedQuality, 60);
  }

  if (excursionRatio >= DEFAULT_REJECTION_RATIO) {
    computedQuality = Math.min(computedQuality, 40);
  } else if (excursionRatio >= DEFAULT_WARNING_RATIO) {
    computedQuality = Math.min(computedQuality, 80 - excursionRatio * 20);
  } else if (excursionRatio > 0) {
    computedQuality = Math.min(computedQuality, 95 - excursionRatio * 10);
  }

  if (manualQuality !== undefined && manualQuality !== null) {
    computedQuality = manualQuality;
  }

  const roundedQuality = Math.max(0, Math.min(100, Math.round(computedQuality)));

  return {
    totalExcursionSec: normalizedExcursion,
    criticalEvents,
    qualityScore: roundedQuality,
  };
}
