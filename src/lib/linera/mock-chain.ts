import {
  type ShipmentEvent,
  type ShipmentState,
  type ParticipantGrantRecord,
  type DeviceBinding,
  type ComplianceSnapshot,
} from "./types";

type AppChainIndexes = {
  byCompany: Map<string, ShipmentState[]>;
  byBranch: Map<string, ShipmentState[]>;
  byStatus: Map<string, ShipmentState[]>;
  byPartner: Map<string, ShipmentState[]>;
  alertsOpen: Map<string, ShipmentState[]>;
};

type AuditSummary = {
  shipmentId: string;
  status: ShipmentState["status"];
  totalExcursionSec: number;
  criticalCount: number;
  lastEventAt?: number;
  custodyTransfers: number;
  latestCorrectiveAction?: string;
  companyId: string;
  originBranchId: string;
  qualityScore: number;
};

export class MockShipmentChain {
  private state: ShipmentState;
  private events: ShipmentEvent[] = [];

  constructor(initial: ShipmentState) {
    this.state = initial;
  }

  get snapshot(): ShipmentState {
    return this.state;
  }

  get eventLog(): ShipmentEvent[] {
    return [...this.events];
  }

  appendEvent(event: ShipmentEvent) {
    this.events.push(event);
  }

  updateParticipants(participants: ParticipantGrantRecord[]) {
    this.state = {
      ...this.state,
      participants,
    };
  }

  updateDevices(devices: DeviceBinding[]) {
    this.state = {
      ...this.state,
      devices,
    };
  }

  updateCompliance(compliance: ComplianceSnapshot, status?: ShipmentState["status"]) {
    this.state = {
      ...this.state,
      compliance,
      status: status ?? this.state.status,
    };
  }
}

export class MockAppChain {
  private shipments = new Map<string, MockShipmentChain>();
  private indexes: AppChainIndexes = {
    byCompany: new Map(),
    byBranch: new Map(),
    byStatus: new Map(),
    byPartner: new Map(),
    alertsOpen: new Map(),
  };

  private auditSummaries = new Map<string, AuditSummary>();

  upsertShipment(snapshot: ShipmentState) {
    let chain = this.shipments.get(snapshot.shipmentId);
    if (!chain) {
      chain = new MockShipmentChain(snapshot);
      this.shipments.set(snapshot.shipmentId, chain);
    } else {
      chain.updateParticipants(snapshot.participants);
      chain.updateDevices(snapshot.devices);
      chain.updateCompliance(snapshot.compliance, snapshot.status);
    }
    this.rebuildIndexes();
    this.rebuildAuditSummary(chain.snapshot);
  }

  appendEvent(shipmentId: string, event: ShipmentEvent) {
    const chain = this.shipments.get(shipmentId);
    if (!chain) return;
    chain.appendEvent(event);
  }

  listShipments(): ShipmentState[] {
    return Array.from(this.shipments.values(), (chain) => chain.snapshot);
  }

  getIndexes(): AppChainIndexes {
    return this.indexes;
  }

  getAuditSummary(shipmentId: string): AuditSummary | undefined {
    return this.auditSummaries.get(shipmentId);
  }

  getCompanyAuditSummaries(): CompanyAuditSummary[] {
    const aggregates = new Map<string, CompanyAuditSummary>();

    for (const chain of this.shipments.values()) {
      const snapshot = chain.snapshot;
      const existing = aggregates.get(snapshot.companyId) ?? {
        companyId: snapshot.companyId,
        shipmentCount: 0,
        activeShipments: 0,
        averageQualityScore: 0,
        totalCriticalEvents: 0,
        branchesInvolved: 0,
      };

      existing.shipmentCount += 1;
      if (snapshot.status !== "finalized" && snapshot.status !== "rejected") {
        existing.activeShipments += 1;
      }
      existing.totalCriticalEvents += snapshot.compliance.criticalEvents.length;
      existing.averageQualityScore += snapshot.compliance.qualityScore;

      aggregates.set(snapshot.companyId, existing);
    }

    // compute branches involved and average quality
    const branchTracker = new Map<string, Set<string>>();
    for (const chain of this.shipments.values()) {
      const snapshot = chain.snapshot;
      const branches = branchTracker.get(snapshot.companyId) ?? new Set<string>();
      branches.add(snapshot.originBranchId);
      branchTracker.set(snapshot.companyId, branches);
    }

    return Array.from(aggregates.values()).map((summary) => {
      const branches = branchTracker.get(summary.companyId);
      return {
        ...summary,
        averageQualityScore:
          summary.shipmentCount > 0
            ? Math.round((summary.averageQualityScore / summary.shipmentCount) * 100) / 100
            : 0,
        branchesInvolved: branches?.size ?? 0,
      };
    });
  }

  private rebuildIndexes() {
    const byCompany = new Map<string, ShipmentState[]>();
    const byBranch = new Map<string, ShipmentState[]>();
    const byStatus = new Map<string, ShipmentState[]>();
    const byPartner = new Map<string, ShipmentState[]>();
    const alertsOpen = new Map<string, ShipmentState[]>();

    for (const chain of this.shipments.values()) {
      const snapshot = chain.snapshot;

      MockAppChain.pushToIndex(byCompany, snapshot.companyId, snapshot);
      MockAppChain.pushToIndex(byBranch, snapshot.originBranchId, snapshot);
      MockAppChain.pushToIndex(byStatus, snapshot.status, snapshot);

      snapshot.participants.forEach((participant) => {
        MockAppChain.pushToIndex(byPartner, participant.participantId, snapshot);
      });

      if (snapshot.compliance.totalExcursionSec > snapshot.sla.maxExcursionSec) {
        MockAppChain.pushToIndex(alertsOpen, snapshot.shipmentId, snapshot);
      }
    }

    this.indexes = {
      byCompany,
      byBranch,
      byStatus,
      byPartner,
      alertsOpen,
    };
  }

  private rebuildAuditSummary(snapshot: ShipmentState) {
    const criticalCount = snapshot.compliance.criticalEvents.length;
    const totalExcursionSec = snapshot.compliance.totalExcursionSec;
    const custodyTransfers = snapshot.custodyTransfers.length;
    const latestTransfer = snapshot.custodyTransfers.at(-1);

    const summary: AuditSummary = {
      shipmentId: snapshot.shipmentId,
      status: snapshot.status,
      totalExcursionSec,
      criticalCount,
      custodyTransfers,
      lastEventAt: latestTransfer?.performedAt,
      latestCorrectiveAction: snapshot.compliance.criticalEvents.at(-1)?.note,
      companyId: snapshot.companyId,
      originBranchId: snapshot.originBranchId,
      qualityScore: snapshot.compliance.qualityScore,
    };

    this.auditSummaries.set(snapshot.shipmentId, summary);
  }

  private static pushToIndex(
    index: Map<string, ShipmentState[]>,
    key: string,
    value: ShipmentState,
  ) {
    const bucket = index.get(key) ?? [];
    bucket.push(value);
    index.set(key, bucket);
  }
}
type CompanyAuditSummary = {
  companyId: string;
  shipmentCount: number;
  activeShipments: number;
  averageQualityScore: number;
  totalCriticalEvents: number;
  branchesInvolved: number;
};
