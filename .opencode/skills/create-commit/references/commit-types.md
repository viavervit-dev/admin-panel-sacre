# Commit Types

## Structure

```txt
<type>(<scope>): <description>

<optional body>

<optional footer notes>
```

## Reserved Prefixes

This project uses **squash merge** to integrate PRs to `development`. Branch commits are combined into a single commit when merging.

**`feat`, `fix`, and `perf`** are reserved for final squash merge (they impact semantic versioning). If the predominant change is refactoring, maintenance, or other, use appropriate type even in squash merge. Breaking changes are indicated with `!` and `BREAKING CHANGE` footer regardless of type.

**Flow:**
```txt
# During development (feature branch)
add(products): modelo `Product` con campos base
add(products): `ProductRepository` con métodos CRUD
add(products): `CreateProductService` de creación de productos
add(products): endpoint POST en `ProductController`
test(products): tests unitarios y de integración

# Final squash merge (functional type)
feat(products): endpoint de creación de productos (`POST /products`)

# Final squash merge (non-functional type)
refactor(orders)!: generalización de `orders` y nuevo modelo de precios
```

## Types

### ⚡ Reserved for squash merge

| Type | What it is | Examples |
|------|------------|----------|
| `feat` | Complete user-visible functionality, production-ready | `feat(users): endpoint de creación de clientes (POST /customers)` |
| `fix` | Complete bug fix, including all necessary changes | `fix(billing): corrección de cálculo de IVA en productos exentos` |
| `perf` | Complete optimization with measurable performance impact | `perf(reports): optimización de consulta de ventas (60% más rápido)` |

**DO NOT use** in intermediate commits (use `add`).

### 🔨 Intermediate development

| Type | What it is | Examples |
|------|------------|----------|
| `add` | Building block that forms part of a larger feature/fix/perf | `add(customers): modelo \`Customer\` con validaciones` |
| `wip` | Temporary checkpoint to save incomplete work. Should not reach main branch | `wip: avance en formulario de registro` |

### Other types

| Type | What it is | When NOT to use | Examples |
|------|------------|-----------------|----------|
| `docs` | Documentation, guides, README, comments | If it modifies code or behavior | `docs: actualización de \`README.md\` con instrucciones` |
| `style` | Formatting: indentation, spaces, linter autofix | If format changes behavior | `style: aplicación de reglas de \`ESLint\`` |
| `refactor` | Changes that don't alter observable functionality | If you introduce functionality or improve performance | `refactor(inventory): modularización de \`constants\`, \`dependencies\` y \`dto\`` |
| `test` | Add, modify, or fix tests | If mocks change production logic | `test(customers): tests para \`CustomerService\`` |
| `chore` | Maintenance that doesn't affect production or tests | Dependencies that change behavior | `chore: actualización de \`ESLint\` a versión 9` |
| `ci` | CI/CD pipeline configuration | If it modifies build tools or dependencies | `ci: workflow para tests en paralelo` |
| `build` | Compilation system, packaging, artifact dependencies | CI only without modifying artifact | `build: actualización de \`React\` a versión 19` |
| `revert` | Revert a previous commit | To undo work in progress (rewrite locally) | `revert: reversión de "feat(auth): login con Google"` |

## Scope

### Format Rules

| Rule | Description | Example |
|------|-------------|---------|
| Exact module name | Matches functional module or main domain | `quote_generator`, `settings`, `common` |
| Domain granularity | Never internal folders or technical layers | ✅ `quote_generator` ❌ `routers`, `services` |
| Format identical to code | Exact identifier from architecture | `quote_generator` (not `cotizaciones`) |
| ASCII, sin acentos | El scope replica el nombre del directorio y el código está en inglés: no admite acentos ni `ñ` | `billing` (not `facturación`) |
| No articles or prefixes | No "el", "la", or additional words | `quote_generator` (not `el-quote_generator`) |

### Multiple Modules

1. **Atomic commits** (recommended): independent changes → separate commits:
   ```bash
   git add src/api/modules/quote_generator/
   git commit -m 'add(quote_generator): endpoint de subida de archivos'
   
   git add src/api/settings/
   git commit -m 'refactor(settings): inmutabilidad en parámetros de configuración'
   ```

2. **Dominant module**: if a change in another module supports the main one, use dominant module's scope:
   ```txt
   add(quote_generator): integración con parámetros de límites de subida
   ```

3. **Cross-cutting changes**: if it impacts globally → `api` (routing, middlewares), `common` (exceptions, utilities), `settings` (global configuration).

4. **Omit scope**: in intermediate commits (`add`, `refactor`, `chore`, `wip`) that span multiple modules without dominant, scope is optional.
