# Proof-of-Concept Architecture

```text
Microsoft 365 email event
        |
        v
Input validation
        |
        v
Idempotency check (organization + provider message ID)
        |
        v
Tenant / property / unit matching
        |
        v
Classifier interface
  - deterministic demo classifier
  - optional Claude adapter
        |
        v
Evidence-based review policy
        |
        +--> maintenance case
        |
        +--> dead letter on failure
```

## What this proves

- Duplicate webhook deliveries do not create duplicate cases.
- Invalid data fails safely into a dead-letter record.
- The AI provider is isolated behind an interface.
- Review routing ignores the model's self-reported confidence.
- High-impact responsibility actions remain under human review.
- The included SQL sketch supports organization isolation and unique source IDs.

## What it deliberately does not claim

- No live Rent Manager authentication is included without client credentials.
- No live Microsoft Graph subscription is created without tenant admin access.
- No lease is interpreted as a final legal or billing decision.
- No automatic Rent Manager write-back occurs.
