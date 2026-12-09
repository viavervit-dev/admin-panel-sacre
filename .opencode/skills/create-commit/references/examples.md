# Examples and Common Errors

## Nominal Phrases (MANDATORY)

**Output must always be in Spanish.** Messages must be **descriptive nominal phrases in Spanish**, not imperative commands.

| ❌ Imperative (DO NOT use) | ✅ Nominal Phrase (use) |
|---------------------------|------------------------|
| `Agregar login con Google` | `login con Google OAuth` |
| `Corregir overflow en cards` | `corrección de overflow en tarjetas móviles` |
| `Implementar lazy loading` | `carga diferida para imágenes de productos` |
| `Crear endpoint de productos` | `endpoint de creación de productos` |
| `Actualizar dependencias` | `actualización de dependencias de seguridad` |
| `Eliminar código deprecado` | `limpieza de código deprecado` |
| `Refactorizar servicio de usuario` | `refactorización del servicio de usuario` |
| `Modularizar el módulo inventory` | `modularización de \`constants\`, \`dependencies\` y \`dto\` por subdominio` |
| `Reubicar products/wholesaler` | `reubicación de \`products/wholesaler\` a \`wholesaler_product\`` |

**Real project examples:**
```txt
refactor(inventory): reubicación de `products/wholesaler` a `wholesaler_product`
refactor(users): alias de dependencias con `Annotated` y `Depends`
refactor(auth): renombrado de servicios JWT y alias `Annotated` en dependencias
refactor(settings): renombrado de `DBSession` a `DBSessionDep` y `get_session_factory()`
refactor: modularización de `orders`, `common/email` y repositorios de `users`
docs: actualización de guía de commits en `workflow/create_commit.md`
```

## Writing Rules

| Rule | Description |
|------|-------------|
| **Spanish** | Description and body in Spanish. Only code identifiers in backticks keep their original language |
| **Lowercase at start** | Except acronyms (`DTO`, `API`, `JWT`) or names in backticks (`` `CustomerRepository` ``) |
| **Backticks** | For libraries, functions, classes, paths, directories, endpoints |
| **No verbs at start** | Not "Agregar", "Corregir", "Crear". Use nouns: "adición de", "corrección de", "creación de", "renombrado de", "modularización de" |
| **No final period** | Never end description with period |
| **72 characters max** | Concise description (counting backticks) |

## Commit Body

**Correct:**
- Coherent narrative text explaining purpose, impact, and scope
- One brief paragraph (2-4 sentences) or paragraph + lists
- Organized around what the change achieves, not technical layers
- Each paragraph is continuous line: line break only at end of complete sentence
- Code concepts between backticks: `` `CustomerService` ``, `` `POST /products` ``

**Incorrect:**
- ❌ Layer list: "• **Modelos**: ..., • **DTOs**: ..., • **Servicios**: ..."
- ❌ Two or more paragraphs separated without list between them
- ❌ Only lists without introductory paragraph
- ❌ Internal class names (`UploadFileService`, `process_file()`)
- ❌ Hyper-technical low-level explanations
- ❌ Vague descriptions: "se ajusta el cálculo de precios"

| ❌ Avoid | ✅ Recommended |
|----------|----------------|
| Technical layer list | Narrative: "Se reemplaza `date_joined` por `created_at` en todos los modelos, añadiendo `updated_at` con trigger automático..." |
| Multiple paragraphs without list | One brief paragraph, or paragraph + lists |
| Only bullets without intro | Initial narrative paragraph, then list by functionality |
| Internal classes | Functional capabilities ("servicio de procesamiento") |
| "se ajusta el cálculo" | "se ajusta la lógica de cálculo en servicios de creación y actualización" |

## Common Errors

### Writing

| ❌ Incorrect | ✅ Correct | Reason |
|--------------|------------|--------|
| `refactor(inventory): split monolithic modules` | `refactor(inventory): modularización de módulos monolíticos` | Spanish mandatory |
| `chore: add codegraph config` | `` chore: adición de configuración de `codegraph` `` | Spanish + backticks |
| `Agregar login con Google` | `login con Google OAuth` | Nominal phrase, lowercase |
| `Corregir el bug de overflow` | `corrección de bug de overflow` | No articles or verbs |
| `Actualizar dependencias.` | `actualización de dependencias` | No period, lowercase |
| `feat(api): Creación de endpoint` | `feat(api): endpoint de creación` | Lowercase |
| `add: DTO de usuario` | `` add: `UserDTO` de usuario `` | Backticks in classes |

### Commit Type

| ❌ Incorrect | ✅ Correct | Reason |
|--------------|------------|--------|
| `feat: creación de modelo Product` | `` add: modelo `Product` `` | Intermediate step, not complete feature |
| `fix: cambio de color de botón` | `style: ajuste de color de botón` | Aesthetic, not bug |
| `feat: actualización de dependencias` | `build: actualización de dependencias` | Not new functionality |
| `chore: corrección de test roto` | `test: corrección de test unitario` | Specific to testing |
| `fix: refactorización de función` | `refactor: reorganización de función` | No bug to fix |
| `feat: mejora de rendimiento` | `perf: optimización de consultas` | Not functionality |

### Other Errors

- ❌ Vague descriptions: `fix: Corrección de bug`, `feat: Cosas nuevas`
- ❌ Commits too large: one commit should do one thing
- ❌ Mix types: don't combine `feat` + `fix` in same commit
- ❌ Execute without confirmation: NEVER execute `git commit` without showing message and waiting for approval
- ❌ Truncate staged diff: NEVER use `git diff --cached <file> | head -150`. ALWAYS review complete diff
