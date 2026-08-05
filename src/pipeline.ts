import { matchTenant } from "./matching.js";
import { normalizeEmailAddress, validateMaintenanceEmail } from "./normalize.js";
import { decideReview } from "./review-policy.js";
import type { TriageClassifier } from "./classifier.js";
import type { WorkflowStore } from "./store.js";
import type {
  DeadLetter,
  MaintenanceCase,
  MaintenanceEmail,
  ProcessResult,
  TenantRecord
} from "./types.js";

function makeIdempotencyKey(email: MaintenanceEmail): string {
  return `${email.organizationId}:m365:${email.providerMessageId}`;
}

function makeStableCaseId(email: MaintenanceEmail): string {
  return `case_${email.organizationId}_${email.providerMessageId}`
    .replaceAll(/[^a-zA-Z0-9_-]/g, "_");
}

function makeDeadLetter(
  payload: unknown,
  error: unknown,
  fallbackId: string
): DeadLetter {
  const partial =
    payload && typeof payload === "object"
      ? (payload as Record<string, unknown>)
      : {};

  const organizationId =
    typeof partial.organizationId === "string"
      ? partial.organizationId
      : undefined;
  const providerMessageId =
    typeof partial.providerMessageId === "string"
      ? partial.providerMessageId
      : undefined;

  const value: DeadLetter = {
    id: `dead_${fallbackId}`,
    error: error instanceof Error ? error.message : "Unknown processing error",
    payload,
    createdAt: new Date().toISOString()
  };

  if (organizationId) {
    value.organizationId = organizationId;
  }
  if (providerMessageId) {
    value.providerMessageId = providerMessageId;
  }

  return value;
}

export class MaintenanceTriagePipeline {
  constructor(
    private readonly tenants: TenantRecord[],
    private readonly classifier: TriageClassifier,
    private readonly store: WorkflowStore
  ) {}

  async process(input: MaintenanceEmail): Promise<ProcessResult> {
    const fallbackId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;

    try {
      validateMaintenanceEmail(input);
      const idempotencyKey = makeIdempotencyKey(input);

      if (await this.store.hasProcessed(idempotencyKey)) {
        const existingCase = await this.store.getCaseByKey(idempotencyKey);

        if (!existingCase) {
          throw new Error(
            "Idempotency record exists but the maintenance case is missing"
          );
        }

        return {
          duplicate: true,
          maintenanceCase: existingCase
        };
      }

      const match = matchTenant(input, this.tenants);
      const classification = await this.classifier.classify(input, match);
      const review = decideReview(match, classification);

      const maintenanceCase: MaintenanceCase = {
        caseId: makeStableCaseId(input),
        organizationId: input.organizationId,
        providerMessageId: input.providerMessageId,
        normalizedSender: normalizeEmailAddress(input.from),
        subject: input.subject.trim(),
        match,
        classification,
        review,
        status: review.requiresHumanReview ? "needs_review" : "triaged",
        createdAt: new Date().toISOString()
      };

      await this.store.saveCase(idempotencyKey, maintenanceCase);

      return {
        duplicate: false,
        maintenanceCase
      };
    } catch (error) {
      const deadLetter = makeDeadLetter(input, error, fallbackId);
      await this.store.saveDeadLetter(deadLetter);

      return {
        duplicate: false,
        deadLetter
      };
    }
  }
}
