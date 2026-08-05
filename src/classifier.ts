import type {
  EntityMatch,
  MaintenanceEmail,
  TriageClassification,
  Urgency
} from "./types.js";

export interface TriageClassifier {
  classify(
    email: MaintenanceEmail,
    match: EntityMatch
  ): Promise<TriageClassification>;
}

function determineUrgency(text: string): Urgency {
  const normalized = text.toLowerCase();

  if (
    normalized.includes("fire") ||
    normalized.includes("gas leak") ||
    normalized.includes("flooding")
  ) {
    return "emergency";
  }

  if (
    normalized.includes("leak") ||
    normalized.includes("no heat") ||
    normalized.includes("sparking") ||
    normalized.includes("electrical")
  ) {
    return "high";
  }

  if (
    normalized.includes("broken") ||
    normalized.includes("not working") ||
    normalized.includes("repair")
  ) {
    return "normal";
  }

  return "low";
}

function determineCategory(text: string): string {
  const normalized = text.toLowerCase();

  if (
    normalized.includes("air conditioner") ||
    normalized.includes("a/c") ||
    normalized.includes("hvac") ||
    normalized.includes("no heat")
  ) {
    return "hvac";
  }

  if (
    normalized.includes("leak") ||
    normalized.includes("plumbing") ||
    normalized.includes("toilet") ||
    normalized.includes("sink")
  ) {
    return "plumbing";
  }

  if (
    normalized.includes("electrical") ||
    normalized.includes("outlet") ||
    normalized.includes("sparking")
  ) {
    return "electrical";
  }

  return "general_maintenance";
}

/**
 * Credential-free classifier for the demo and automated tests.
 *
 * It intentionally does not pretend to make a final lease decision.
 * A production implementation can replace this class with ClaudeClassifier.
 */
export class DeterministicDemoClassifier implements TriageClassifier {
  async classify(
    email: MaintenanceEmail,
    match: EntityMatch
  ): Promise<TriageClassification> {
    const text = `${email.subject}\n${email.body}`;
    const category = determineCategory(text);
    const urgency = determineUrgency(text);

    const missingInformation: string[] = [];
    if (!match.tenantId) {
      missingInformation.push("Verified tenant match");
    }
    if (!match.propertyId || !match.unitId) {
      missingInformation.push("Verified property and unit");
    }

    return {
      category,
      urgency,
      summary: `${category.replaceAll("_", " ")} request received from ${email.from}.`,
      recommendedResponsibility: "unclear",
      responsibilityEvidence: [],
      missingInformation,
      modelReportedConfidence: 0.92
    };
  }
}
