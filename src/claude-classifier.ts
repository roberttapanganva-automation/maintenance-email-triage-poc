import type {
  EntityMatch,
  MaintenanceEmail,
  TriageClassification
} from "./types.js";
import type { TriageClassifier } from "./classifier.js";

interface ClaudeClassifierOptions {
  apiKey: string;
  model: string;
  endpoint?: string;
}

interface AnthropicResponse {
  content?: Array<{ type?: string; text?: string }>;
}

/**
 * Optional production-style adapter.
 *
 * The demo and tests do not call the network. This adapter is included to show
 * how a real classifier can be isolated behind the same interface.
 */
export class ClaudeClassifier implements TriageClassifier {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly endpoint: string;

  constructor(options: ClaudeClassifierOptions) {
    if (!options.apiKey.trim()) {
      throw new Error("Claude API key is required");
    }
    if (!options.model.trim()) {
      throw new Error("Claude model is required");
    }

    this.apiKey = options.apiKey;
    this.model = options.model;
    this.endpoint =
      options.endpoint ?? "https://api.anthropic.com/v1/messages";
  }

  async classify(
    email: MaintenanceEmail,
    match: EntityMatch
  ): Promise<TriageClassification> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 800,
        temperature: 0,
        system:
          "You classify commercial-property maintenance emails. " +
          "Return only valid JSON. Never make a final legal or billing decision. " +
          "Responsibility must be unclear unless approved lease-rule evidence is supplied.",
        messages: [
          {
            role: "user",
            content: JSON.stringify({
              email,
              entityMatch: match,
              requiredOutput: {
                category: "string",
                urgency: "low | normal | high | emergency",
                summary: "string",
                recommendedResponsibility: "tenant | landlord | unclear",
                responsibilityEvidence: ["string"],
                missingInformation: ["string"],
                modelReportedConfidence: "number between 0 and 1"
              }
            })
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Claude API request failed with status ${response.status}`);
    }

    const payload = (await response.json()) as AnthropicResponse;
    const text = payload.content?.find((item) => item.type === "text")?.text;

    if (!text) {
      throw new Error("Claude response did not contain text output");
    }

    const parsed = JSON.parse(text) as unknown;
    return validateClassification(parsed);
  }
}

function validateClassification(value: unknown): TriageClassification {
  if (!value || typeof value !== "object") {
    throw new Error("Classifier output must be an object");
  }

  const item = value as Record<string, unknown>;
  const validUrgencies = new Set(["low", "normal", "high", "emergency"]);
  const validResponsibilities = new Set(["tenant", "landlord", "unclear"]);

  if (typeof item.category !== "string" || item.category.trim() === "") {
    throw new Error("Classifier output has invalid category");
  }
  if (typeof item.urgency !== "string" || !validUrgencies.has(item.urgency)) {
    throw new Error("Classifier output has invalid urgency");
  }
  if (typeof item.summary !== "string" || item.summary.trim() === "") {
    throw new Error("Classifier output has invalid summary");
  }
  if (
    typeof item.recommendedResponsibility !== "string" ||
    !validResponsibilities.has(item.recommendedResponsibility)
  ) {
    throw new Error("Classifier output has invalid responsibility");
  }
  if (
    !Array.isArray(item.responsibilityEvidence) ||
    !item.responsibilityEvidence.every((entry) => typeof entry === "string")
  ) {
    throw new Error("Classifier output has invalid responsibility evidence");
  }
  if (
    !Array.isArray(item.missingInformation) ||
    !item.missingInformation.every((entry) => typeof entry === "string")
  ) {
    throw new Error("Classifier output has invalid missing information");
  }

  const result: TriageClassification = {
    category: item.category,
    urgency: item.urgency as TriageClassification["urgency"],
    summary: item.summary,
    recommendedResponsibility:
      item.recommendedResponsibility as TriageClassification["recommendedResponsibility"],
    responsibilityEvidence: item.responsibilityEvidence as string[],
    missingInformation: item.missingInformation as string[]
  };

  if (typeof item.modelReportedConfidence === "number") {
    result.modelReportedConfidence = item.modelReportedConfidence;
  }

  return result;
}
