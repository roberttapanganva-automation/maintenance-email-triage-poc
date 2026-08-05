# How to Replace the Incorrect GitHub Upload

The current GitHub repository was uploaded with the folder structure
flattened and several files containing the wrong content.

## Correct repository structure

```text
.github/workflows/ci.yml
docs/architecture.md
src/classifier.ts
src/claude-classifier.ts
src/index.ts
src/matching.ts
src/normalize.ts
src/pipeline.ts
src/review-policy.ts
src/store.ts
src/types.ts
supabase/001_schema.sql
tests/pipeline.test.mjs
.env.example
.gitignore
APPLICATION_NOTE.md
DEMO_OUTPUT.json
README.md
TEST_RESULTS.txt
package.json
tsconfig.json
```

## Recommended method: GitHub Desktop

1. Clone the existing repository in GitHub Desktop.
2. Open the repository folder on your computer.
3. Delete the incorrectly uploaded files from that folder.
4. Copy every file and folder from this corrected package into the
   repository folder.
5. Return to GitHub Desktop.
6. Review the changed-file list.
7. Commit with:
   `Fix repository structure and restore runnable proof of concept`
8. Push to `main`.

## Command-line method

Run these commands from a terminal after extracting this package:

```bash
git clone https://github.com/roberttapanganva-automation/maintenance-email-triage-poc.git
cd maintenance-email-triage-poc

# Delete tracked files while keeping the .git folder.
git rm -r .

# Copy the corrected package contents into this folder.
# Then:
git add .
git commit -m "Fix repository structure and restore runnable proof of concept"
git push origin main
```

Do not commit `.env`, API keys, passwords, or service-role credentials.

## Verify after pushing

The repository root should show folders named:

- `.github`
- `docs`
- `src`
- `supabase`
- `tests`

Then GitHub Actions should run the `Build and test` workflow.
