import type { DeadLetter, MaintenanceCase } from "./types.js";

export interface WorkflowStore {
  hasProcessed(idempotencyKey: string): Promise<boolean>;
  saveCase(idempotencyKey: string, value: MaintenanceCase): Promise<void>;
  getCaseByKey(idempotencyKey: string): Promise<MaintenanceCase | undefined>;
  saveDeadLetter(value: DeadLetter): Promise<void>;
}

export class InMemoryWorkflowStore implements WorkflowStore {
  readonly cases = new Map<string, MaintenanceCase>();
  readonly deadLetters: DeadLetter[] = [];

  async hasProcessed(idempotencyKey: string): Promise<boolean> {
    return this.cases.has(idempotencyKey);
  }

  async saveCase(
    idempotencyKey: string,
    value: MaintenanceCase
  ): Promise<void> {
    if (this.cases.has(idempotencyKey)) {
      throw new Error(`Duplicate idempotency key: ${idempotencyKey}`);
    }

    this.cases.set(idempotencyKey, value);
  }

  async getCaseByKey(
    idempotencyKey: string
  ): Promise<MaintenanceCase | undefined> {
    return this.cases.get(idempotencyKey);
  }

  async saveDeadLetter(value: DeadLetter): Promise<void> {
    this.deadLetters.push(value);
  }
}
