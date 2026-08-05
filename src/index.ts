import { DeterministicDemoClassifier } from "./classifier.js";
import { MaintenanceTriagePipeline } from "./pipeline.js";
import { InMemoryWorkflowStore } from "./store.js";
import type { MaintenanceEmail, TenantRecord } from "./types.js";

const tenants: TenantRecord[] = [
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

const sampleEmail: MaintenanceEmail = {
  organizationId: "org_demo",
  providerMessageId: "AAMkAG-demo-001",
  from: "Sarah@Example.com",
  subject: "Urgent: A/C leak in Unit 305",
  body:
    "The air conditioner is leaking water near an electrical outlet. " +
    "Please send someone as soon as possible.",
  receivedAt: "2026-08-05T13:00:00.000Z"
};

const store = new InMemoryWorkflowStore();
const pipeline = new MaintenanceTriagePipeline(
  tenants,
  new DeterministicDemoClassifier(),
  store
);

const first = await pipeline.process(sampleEmail);
const duplicate = await pipeline.process(sampleEmail);

console.log(
  JSON.stringify(
    {
      firstRun: first,
      duplicateRun: duplicate,
      storedCaseCount: store.cases.size,
      deadLetterCount: store.deadLetters.length
    },
    null,
    2
  )
);
