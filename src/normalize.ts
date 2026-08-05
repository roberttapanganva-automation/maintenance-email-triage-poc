import type { MaintenanceEmail } from "./types.js";

export function normalizeEmailAddress(value: string): string {
  return value.trim().toLowerCase();
}

export function validateMaintenanceEmail(input: MaintenanceEmail): void {
  const required: Array<keyof MaintenanceEmail> = [
    "organizationId",
    "providerMessageId",
    "from",
    "subject",
    "body",
    "receivedAt"
  ];

  for (const field of required) {
    const value = input[field];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`Missing or invalid required field: ${field}`);
    }
  }

  if (!normalizeEmailAddress(input.from).includes("@")) {
    throw new Error("Invalid sender email address");
  }

  if (Number.isNaN(Date.parse(input.receivedAt))) {
    throw new Error("Invalid receivedAt timestamp");
  }
}
