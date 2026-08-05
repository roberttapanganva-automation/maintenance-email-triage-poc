import type {
  EntityMatch,
  ReviewDecision,
  TriageClassification
} from "./types.js";

/**
 * Review routing is based on observable evidence and business risk.
 * The model's self-reported confidence is deliberately not used.
 */
export function decideReview(
  match: EntityMatch,
  classification: TriageClassification
): ReviewDecision {
  const reasons: string[] = [];

  const evidenceChecks = [
    Boolean(match.tenantId),
    Boolean(match.propertyId),
    Boolean(match.unitId),
    classification.responsibilityEvidence.length > 0
  ];

  const evidenceScore =
    evidenceChecks.filter(Boolean).length / evidenceChecks.length;

  if (!match.tenantId) {
    reasons.push("Tenant could not be verified.");
  }

  if (!match.propertyId || !match.unitId) {
    reasons.push("Property or unit could not be verified.");
  }

  if (classification.missingInformation.length > 0) {
    reasons.push(
      `Missing information: ${classification.missingInformation.join(", ")}.`
    );
  }

  if (classification.urgency === "high" || classification.urgency === "emergency") {
    reasons.push("Urgent maintenance requests require staff review.");
  }

  if (classification.recommendedResponsibility === "unclear") {
    reasons.push("Responsibility is not supported by approved lease-rule evidence.");
  }

  if (classification.responsibilityEvidence.length === 0) {
    reasons.push("No responsibility evidence was supplied.");
  }

  // Phase 1 safety rule: any responsibility recommendation is reviewed before
  // cost allocation, tenant messaging, or a Rent Manager write-back.
  reasons.push("Phase 1 requires human approval before responsibility actions.");

  return {
    requiresHumanReview: reasons.length > 0,
    reasons: Array.from(new Set(reasons)),
    evidenceScore
  };
}
