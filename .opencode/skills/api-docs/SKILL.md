---
name: api-docs
description: "Use when implementing or changing code that consumes an API endpoint: a new consumer, a changed input or output schema, or an integration error caused by a schema mismatch."
license: Apache-2.0
metadata:
  author: "theasintota"
  version: "1.4"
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
| Spec unreachable (API down, implementation mode) | Report error, do NOT guess. Ask user to start the API; if the docs URL changed, adjust the `OPENAPI_URL` constant in `assets/fetch-openapi.js` |
| Ambiguous schema (allOf, oneOf, anyOf) | Resolve composition into concrete TypeScript types before writing code |

## Spec Guide (`openapi-docs.json`)

Map of the document and where to find each fact. Every `$ref` has the form `#/components/schemas/<Name>` → open `components.schemas.<Name>` and resolve nested refs recursively until the schema is fully concrete.

### 1. Which endpoints exist and what each does
- `paths` → one key per URL (e.g. `/api/v1/inventory/product/`); inside, one key per HTTP method (`get`, `post`, `patch`, `delete`).
- Each operation carries: `summary` (short name), `description` (what it does, its **"Requisitos de Acceso"** — required role, required permission, whether auth cookies are mandatory — and the execution flow), `operationId`, and `tags` (domain: `Autenticación`, `Usuarios`, `Inventario`, `Países`, `Órdenes/Transacciones`, `Utilidades`).
- **Protected or public — read it from the `description`**, in its "Requisitos de Acceso" block: **`Acceso Público`/`Acceso Anónimo`** → open, no cookies needed; **`Rol requerido` + `Permiso requerido` + `Autenticación: Cookies obligatorias`** → protected (the UI may hide the action from users lacking the role/permission, but wholesale visibility is enforced by the API, never by client-side filtering); mixed case **`Autenticación: Opcional`** (e.g. category/product lists) → anyone may call it, and the caller's identity only determines which data variant is returned.
- Inventory of all endpoints: enumerate `paths` keys × methods with `summary` and `tags` — no other section is needed for that.

### 2. Endpoint inputs (path/query params)
- `parameters[]` → `name`, `in` (`"path"` or `"query"`), `required`, `schema` (`type`, `format`, `minimum`/`maximum`…). Example: `product_id` (`format: uuid`) in path; `offset` (≥ 0) and `limit` (1–50) in query on paginated list endpoints (all except the countries catalog).
- Auth is via `HttpOnly` cookies (`access_token`, `refresh_token`) sent automatically by the fetch client (`credentials: 'include'`) — it is not declared as `securitySchemes`; read "Requisitos de Acceso" in the operation `description`.

### 3. Request body fields (what a form must contain)
- Pointer: `requestBody.content["application/json"].schema.$ref` → the input DTO in `components.schemas` (e.g. `CreateCustomerDTO`). `requestBody.required: true` means the body is mandatory.
- Inside the DTO:
  - `properties` → one entry per form field: `description` (label meaning), `type`/`format`, `examples`.
  - `required` (array) → fields the user MUST fill; anything absent there is optional.
  - Per-field constraints → Zod rules: `maxLength`/`minLength` → `.min()/.max()`; `minimum`/`maximum`/`exclusiveMinimum` → `.gte()/.lte()/.gt()`; `pattern` → `.regex()`; `enum` (or `$ref` to an enum schema like `DocumentTypesCustomer`) → `z.enum` + `<select>` options; `minItems`/`maxItems` → array length bounds.
  - `anyOf: [..., {"type": "null"}]` → optional/nullable field (`.optional()`).
  - `anyOf: [number, string]` → money/decimal field: accept both, validate the numeric string via its `pattern` (≤ 2 decimals).
  - `x-validation-errors[]` → the EXACT Spanish messages the API returns per field. Reuse them verbatim as form error messages so client and server copy match.

### 4. All HTTP responses of an endpoint
- `responses` → one key per status code: `200`/`201`/`204` (success; `204` has no `content` — login/logout/refresh), `400` (per-field validation errors — see the `data` shape mirroring the DTO fields), `401` (session/JWT failures, with named `examples`), `403` (missing permission), `404` (not found), `409` (business conflict, e.g. reserved stock), `502`/`504` (payment gateway), `503` (dependency down).
- Each `description` states the meaning in Spanish; `examples`/`examples.<name>.value` show real payloads to handle.

### 5. Output/response schemas
- Every success body wraps the payload in the `Response[T]` envelope (`Response_<T>_` schemas): `success`, `pagination`, `message`, `data`. The typed payload is inside `data` — resolve its `$ref` (`Read*DTO`, `*AdminDTO`, `*SummaryDTO`).
- Paginated lists: `Response_PaginatedData_<T>__` → `data.items[]` of `<T>` + `data.meta` (`total`, `offset`, `limit`).
- Role-variant payloads: `anyOf` inside `data` (e.g. `Response_Union_ProducAdminDTO__ProductCustomerDTO__` — admin view vs public view) → model as a union/discriminated type and use the endpoint `description` to decide which variant the admin panel gets.
- Money in responses arrives as a **decimal `string`** (`pattern` `^...$`), not `number` — type it `string` and format at render time.

## Execution Steps

1. **Determine intent.** Is the user asking to **implement/adjust** an endpoint, or just **query** API information?

2. **Check or fetch the spec:**
   - Check if `.opencode/skills/api-docs/openapi-docs.json` already exists.
   - **Implementation mode:** ALWAYS run the script to get a fresh copy:
     ```bash
     node .opencode/skills/api-docs/assets/fetch-openapi.js
     ```
   - **Query mode + file exists:** Skip download, proceed to read the file.
   - **Query mode + file missing:** Run the script to download it first. Keep the file after answering (user may ask more questions).

3. **Read the spec.** Open `.opencode/skills/api-docs/openapi-docs.json` following the **Spec Guide** above (§1 endpoints, §2–§3 inputs and form fields, §4 responses, §5 output schemas). The file is large — never read it whole: jump to `paths.<url>.<method>` and resolve only the `$ref`s you need (search by URL, `operationId`, or schema name). If a `$ref` target does not exist in `components.schemas`, report it as a spec inconsistency instead of inventing fields.

4. **For queries:** Extract and present the requested information (endpoint description, parameters, schemas, response examples). Stop here — no code changes.

5. **For implementations** — continue with the full flow:
   - **Evaluate context and load relevant skills** from `<available_skills>`. Load ALL skills whose triggers match the task.
   - **Locate the endpoint** in `paths` object. Note the HTTP method.
   - **Extract the access model** from the `description` ("Requisitos de Acceso"): the allowed role(s) and the specific permission (e.g. `products.create`, `wholesaler.read`) decide WHERE this consumer belongs in the admin panel (which routes, pages, or actions are admin-gated), HOW errors branch (`401` → session expired/missing: trigger refresh flow or redirect to login; `403` → lacking permission: hide or disable the action), and WHICH response variant the panel receives when the endpoint supports both public and private views (`*AdminDTO` vs public/`*SummaryDTO`) — the admin panel must code against the admin variant.
   - **Extract the contract:** parameters, request body schema, response schema, resolve `$ref` references.
   - **Compare with existing implementation** (if adjusting): diff types, field names, required vs optional.
   - **Implement the delta:** update types, services, hooks, Zod schemas. Preserve patterns from `shared/api/client.ts`.
   - **Verify consistency.** No orphan types or mismatched names.

## Output Contract

- **For queries:** The requested endpoint information (description, params, schemas, examples).
- **For implementations:** Endpoint contract summary + access model applied (role, permission, 401/403 branching, response variant used) + list of files modified + any unresolved schema references.
