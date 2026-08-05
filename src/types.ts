export type Responsibility = "tenant" | "landlord" | "unclear";
export type Urgency = "low" | "normal" | "high" | "emergency";

export interface MaintenanceEmail {
  organizationId: string;
  providerMessageId: string;
  from: string;
  subject: string;
  body: string;
  receivedAt: string;
}

export interface TenantRecord {
  organizationId: string;
  tenantId: string;
  tenantName: string;
  email: string;
  propertyId: string;
  propertyName: string;
  unitId: string;
  unitLabel: string;
}

export interface EntityMatch {
  tenantId?: string;
  tenantName?: string;
  propertyId?: string;
  propertyName?: string;
  unitId?: string;
  unitLabel?: string;
  evidence: string[];
}

export interface TriageClassification {
  category: string;
  urgency: Urgency;
  summary: string;
  recommendedResponsibility: Responsibility;
  responsibilityEvidence: string[];
  missingInformation: string[];
  modelReportedConfidence?: number;
}

export interface ReviewDecision {
  requiresHumanReview: boolean;
  reasons: string[];
  evidenceScore: number;
}

export interface MaintenanceCase {
  caseId: string;
  organizationId: string;
  providerMessageId: string;
  normalizedSender: string;
  subject: string;
  match: EntityMatch;
  classification: TriageClassification;
  review: ReviewDecision;
  status: "needs_review" | "triaged";
  createdAt: string;
}

export interface DeadLetter {
  id: string;
  organizationId?: string;
  providerMessageId?: string;
  error: string;
  payload: unknown;
  createdAt: string;
}

export interface ProcessResult {
  duplicate: boolean;
  maintenanceCase?: MaintenanceCase;
  deadLetter?: DeadLetter;
}
