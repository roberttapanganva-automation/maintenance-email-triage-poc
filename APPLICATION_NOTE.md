# Optional Bonus Note

I built a small maintenance-email triage proof of concept to demonstrate the
approach described in my application.

The proof of concept is intentionally credential-free and does not pretend to
connect to Rent Manager or Microsoft 365 without client access. It focuses on
the production behaviors I would want around those integrations:

- input validation
- idempotent event handling
- tenant/property/unit matching
- a replaceable AI classifier interface
- evidence-based review routing
- dead-letter handling
- automated tests
- a Supabase schema sketch

The default classifier is deterministic so the tests are repeatable. An
optional Claude adapter is included behind the same interface, but the system
does not trust the model's self-reported confidence when deciding whether a
person should review the case.

Recommended repository description:

> Small production-minded TypeScript proof of concept for AI-assisted
> commercial-property maintenance email triage, with idempotency, evidence
> checks, human review, dead-letter handling, tests, and a Supabase schema.
