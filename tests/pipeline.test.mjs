import test from "node:test";
import assert from "node:assert/strict";

import { DeterministicDemoClassifier } from "../dist/classifier.js";
import { MaintenanceTriagePipeline } from "../dist/pipeline.js";
import { InMemoryWorkflowStore } from "../dist/store.js";

const tenants = [
  {
    organizationId: "org_demo",
    tenantId: "tenant_1001",
    tenantName: "Sarah Cruz",
    email: "sarah@example.com",
    propertyId: "property_200",
    propertyName: "Pine Plaza",
    unitId: "unit_305",
    unitLabel: "305"
  }
];

function makePipeline() {
  const store = new InMemoryWorkflowStore();
  const pipeline = new MaintenanceTriagePipeline(
    tenants,
    new DeterministicDemoClassifier(),
    store
  );
  return { store, pipeline };
}

function knownTenantEmail() {
  return {
    organizationId: "org_demo",
    providerMessageId: "message-001",
    from: "Sarah@Example.com",
    subject: "A/C leak in Unit 305",
    body: "Water is leaking near an electrical outlet.",
    receivedAt: "2026-08-05T13:00:00.000Z"
  };
}

test("creates a reviewable maintenance case with a verified tenant match", async () => {
  const { pipeline } = makePipeline();
  const result = await pipeline.process(knownTenantEmail());

  assert.equal(result.duplicate, false);
  assert.ok(result.maintenanceCase);
  assert.equal(result.maintenanceCase.match.tenantId, "tenant_1001");
  assert.equal(result.maintenanceCase.classification.urgency, "high");
  assert.equal(result.maintenanceCase.status, "needs_review");
  assert.equal(result.maintenanceCase.review.requiresHumanReview, true);
  assert.ok(
    result.maintenanceCase.review.reasons.some((reason) =>
      reason.includes("Phase 1")
    )
  );
});

test("prevents duplicate processing using the provider message id", async () => {
  const { store, pipeline } = makePipeline();
  const email = knownTenantEmail();

  const first = await pipeline.process(email);
  const second = await pipeline.process(email);

  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(store.cases.size, 1);
  assert.equal(
    second.maintenanceCase?.caseId,
    first.maintenanceCase?.caseId
  );
});

test("routes an unmatched sender to review", async () => {
  const { pipeline } = makePipeline();

  const result = await pipeline.process({
    ...knownTenantEmail(),
    providerMessageId: "message-002",
    from: "unknown@example.com"
  });

  assert.ok(result.maintenanceCase);
  assert.equal(result.maintenanceCase.match.tenantId, undefined);
  assert.equal(result.maintenanceCase.review.requiresHumanReview, true);
  assert.ok(
    result.maintenanceCase.review.reasons.some((reason) =>
      reason.includes("Tenant could not be verified")
    )
  );
});

test("captures invalid input in a dead-letter record", async () => {
  const { store, pipeline } = makePipeline();

  const result = await pipeline.process({
    ...knownTenantEmail(),
    providerMessageId: ""
  });

  assert.ok(result.deadLetter);
  assert.equal(store.deadLetters.length, 1);
  assert.match(result.deadLetter.error, /providerMessageId/);
});
