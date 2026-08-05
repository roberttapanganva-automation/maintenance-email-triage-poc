import { normalizeEmailAddress } from "./normalize.js";
import type { EntityMatch, MaintenanceEmail, TenantRecord } from "./types.js";

export function matchTenant(
  email: MaintenanceEmail,
  tenants: TenantRecord[]
): EntityMatch {
  const sender = normalizeEmailAddress(email.from);
  const tenant = tenants.find(
    (record) =>
      record.organizationId === email.organizationId &&
      normalizeEmailAddress(record.email) === sender
  );

  if (!tenant) {
    return {
      evidence: ["No tenant matched the sender email address."]
    };
  }

  return {
    tenantId: tenant.tenantId,
    tenantName: tenant.tenantName,
    propertyId: tenant.propertyId,
    propertyName: tenant.propertyName,
    unitId: tenant.unitId,
    unitLabel: tenant.unitLabel,
    evidence: [
      `Sender matched tenant ${tenant.tenantName}.`,
      `Matched property ${tenant.propertyName} and unit ${tenant.unitLabel}.`
    ]
  };
}
