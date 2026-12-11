---
name: api-docs
description: "Use when implementing or changing code that consumes an API endpoint: a new consumer, a changed input or output schema, or an integration error caused by a schema mismatch."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.1"
---

## Activation Contract

Load this skill when:
- Implementing a new API endpoint consumer (service, React Query hook, or form submission).
- Adjusting an existing implementation because the API input/output schema changed.
- Debugging an API integration error that may be caused by schema mismatch.
- Querying API documentation: "how does endpoint X work", "what does endpoint Y return", "what params does Z need".
- User references endpoint changes, API documentation, or OpenAPI specs.

## Hard Rules

- ALWAYS use the spec at `.opencode/skills/api-docs/openapi-docs.json` as the source of truth for API information.
- NEVER guess schemas from memory — always read from the spec file.
- ALWAYS evaluate context and load ALL relevant skills from `<available_skills>` and AGENTS.md §3 before implementation. This is not optional.
- The API uses httponly cookies for auth (`credentials: 'include'`). Never add Authorization headers manually unless the spec requires it.
- Match TypeScript types EXACTLY to the OpenAPI schema. Do not add optional fields the API does not return.

## Decision Gates

| Situation | Action |
|-----------|--------|
| **Implementation** (new or adjust endpoint) | Ensure fresh spec exists → read file → extract schemas → implement |
| **Query only** (how does X work, what does Y return) | Check if spec file exists → if yes, read it and answer → if no, download first, then answer |
| Spec unreachable (API down, implementation mode) | Report error, do NOT guess. Ask user to start API or provide spec |
| Ambiguous schema (allOf, oneOf, anyOf) | Resolve composition into concrete TypeScript types before writing code |

## Execution Steps

1. **Determine intent.** Is the user asking to **implement/adjust** an endpoint, or just **query** API information?

2. **Check or fetch the spec:**
   - Check if `.opencode/skills/api-docs/openapi-docs.json` already exists.
   - **Implementation mode:** ALWAYS run the script to get a fresh copy:
     ```bash
     node .opencode/skills/api-docs/assets/fetch-openapi.js ${VITE_API_URL}/openapi.json
     ```
   - **Query mode + file exists:** Skip download, proceed to read the file.
   - **Query mode + file missing:** Run the script to download it first. Keep the file after answering (user may ask more questions).

3. **Read the spec.** Open `.opencode/skills/api-docs/openapi-docs.json` and locate the relevant information.

4. **For queries:** Extract and present the requested information (endpoint description, parameters, schemas, response examples). Stop here — no code changes.

5. **For implementations** — continue with the full flow:
   - **Evaluate context and load relevant skills** from `<available_skills>`. Load ALL skills whose triggers match the task.
   - **Locate the endpoint** in `paths` object. Note the HTTP method.
   - **Extract the contract:** parameters, request body schema, response schema, resolve `$ref` references.
   - **Compare with existing implementation** (if adjusting): diff types, field names, required vs optional.
   - **Implement the delta:** update types, services, hooks, Zod schemas. Preserve patterns from `shared/api/client.ts`.
   - **Verify consistency.** No orphan types or mismatched names.

## Output Contract

- **For queries:** The requested endpoint information (description, params, schemas, examples).
- **For implementations:** Endpoint contract summary + list of files modified + any unresolved schema references.
