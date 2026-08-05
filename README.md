# Maintenance Email Triage Proof of Concept

A small, production-minded proof of concept for the Backend / Automation
Engineer application exercise.

It demonstrates:

- maintenance-email validation
- tenant/property/unit matching
- idempotent processing
- structured classifier output
- evidence-based human-review routing
- dead-letter handling
- automated tests
- an optional Claude API adapter
- a Supabase schema sketch

## Why the scope is intentionally small

A credible Rent Manager or Microsoft Graph integration requires client-created
credentials, permissions, real endpoint access, and representative data.
This repository does not fake those dependencies.

Instead, it proves the reliability patterns that would sit between an inbound
Microsoft 365 email and the later Rent Manager workflow.

## Run it

Requirements:

- Node.js 20 or newer
- npm

```bash
npm install
npm test
npm run demo
```

The demo and tests do not need an API key.

## Expected behavior

The sample email is matched to a known tenant and classified as an urgent HVAC
request. It still goes to human review because:

- it is urgent
- no approved lease-rule evidence was supplied
- Phase 1 does not automate cost responsibility or tenant communication

The same email is then processed a second time. The idempotency key prevents a
duplicate maintenance case.

## Optional Claude adapter

`src/claude-classifier.ts` contains an optional adapter using the Anthropic
Messages API. It is not used by the tests.

A real deployment should:

1. store the API key in a secret manager or environment variable
2. pass the model name through configuration
3. validate every response
4. retry only transient failures
5. log the prompt version and model metadata
6. route invalid or unsupported output to review

The application should not rely on the model's own confidence number. Review
routing should use observable evidence such as successful record matches,
approved rule evidence, missing fields, and business risk.

## Production next steps

1. Replace the in-memory store with a Supabase repository.
2. Add Microsoft Graph webhook verification and subscription renewal.
3. Add Graph delta synchronization as a recovery path.
4. Add a read-only Rent Manager synchronization spike.
5. Add approved lease-rule records and clause references.
6. Add structured logs, retry policy, and a replay screen.
7. Add organization-aware authorization and reviewed RLS policies.

## Security notes

- Do not request shared passwords.
- Use client-created credentials and least-privilege permissions.
- Keep development and production environments separate.
- Do not expose service-role keys to a browser.
- Review retention requirements for emails, leases, invoices, and attachments.

## Continuous integration

The repository includes a GitHub Actions workflow that installs dependencies,
compiles the TypeScript project, and runs the automated tests on every push and
pull request to `main`.

A green workflow run demonstrates that the public repository is reproducible.
