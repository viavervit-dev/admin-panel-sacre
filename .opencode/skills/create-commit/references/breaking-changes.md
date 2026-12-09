# Breaking Changes

## Decisive Rule

Add `BREAKING CHANGE` if and only if the change requires any of these three things:

| Criterion | Example |
|-----------|---------|
| Consumers need to change their code/config | Change in required parameters |
| The form, name, or semantics of an API/contract changed | Rename response fields |
| A behavior/endpoint was removed or replaced | Remove deprecated endpoint |

## Detection Signals in Diff

### DTOs and Models
- Field deletion in response DTOs (e.g., `payment_data` removed from `ReadOrderDTO`)
- Field renaming in DTOs (e.g., `subtotal` → `total_excluding_taxes`)
- Data type change in existing fields (e.g., `dict` → `str`)
- Change from nullable to non-nullable in response fields
- Field deletion in input DTOs (e.g., `discount` removed from `CreateWholesalerProductDTO`)

### Endpoints and Routers
- Complete endpoint deletion
- Route change (e.g., `/orders/purchase/` → `/orders/`)
- HTTP method change (e.g., `POST` → `PUT`)
- Change in required parameters (optional field → required)
- Response structure change (object field → string)

### Services and Repositories
- Deletion of public methods consumed by other modules
- Public method signature change (parameters or return type)

If you detect **any** of these signals: add `!` after type/scope (e.g., `add(orders)!:`) and add footer `BREAKING CHANGE:`.

## How to Document Footer

**Mandatory structure:**

1. **Introductory paragraph**: continuous narrative text describing what changed, what was removed/replaced, and what was added. Don't use rigid labels ("Before:", "After:", "Impact:"). Write as flowing text.

2. **Migration steps**: numbered list with concrete actions. Each step must specify:
   - Exact endpoint with HTTP method + route: `GET /orders/`, `POST /inventory/wholesaler-products/`
   - Exact field or parameter in backticks
   - Concrete action: rename, delete, replace, update

**Format:**
```txt
BREAKING CHANGE: <narrative text describing what changed and the impact>.
Pasos de migración:
1. <concrete action on specific endpoint>
2. <concrete action on specific endpoint>
```

**Rules:**
- Be specific: name exact endpoints, fields, and parameters (not "changes in the API")
- Include all breaking changes from the commit
- If it affects multiple endpoints, specify each one

## Complete Example

```txt
feat(orders)!: generalización de `orders` y nuevo modelo de precios de `inventory`

Generalización del módulo de órdenes que eleva la estructura de compra al nivel superior del módulo, moviendo endpoints de `/orders/purchase/` a `/orders/`, unificando la terminología de "orden de compra" a "orden", y simplificando los DTOs de listado. Refactorización del modelo de precios del inventario que invierte el flujo para que el usuario ingrese el precio de venta con IVA y el sistema calcule el precio neto, eliminando `profit_margin` y `exclusive`, y agregando `price_neto`, `price_sale`, `tax_amount`, `discount` y `discount_amount` en productos de mayorista.

BREAKING CHANGE: los endpoints de órdenes se reubican de `/orders/purchase/` a `/orders/`, el parámetro de ruta cambia de `purchase_order_id` a `order_id`, el campo `customer` en el listado pasa de ser un objeto con datos fiscales a un string con solo el nombre, el campo `payment_data` se elimina del listado de órdenes, y en productos de mayorista se eliminan los campos `profit_margin` y `exclusive` reemplazados por `price_neto`, `price_sale`, `tax_amount`, `discount` y `discount_amount`.
Pasos de migración:
1. Reemplazar todas las llamadas de `/orders/purchase/` a `/orders/` en los métodos `GET`, `POST`, `PUT`, `PATCH` y `DELETE`.
2. Renombrar el parámetro de ruta `purchase_order_id` a `order_id` en `GET /orders/{order_id}/`.
3. Ajustar la lectura del campo `customer` en la respuesta de `GET /orders/`: ahora retorna un string con el nombre del cliente en lugar de un objeto con datos fiscales.
4. Eliminar la dependencia del campo `payment_data` en la respuesta de `GET /orders/`.
5. En la integración con productos de mayorista (`GET /inventory/wholesaler-products/`, `POST /inventory/wholesaler-products/`): eliminar uso de `profit_margin` y `exclusive`, y usar los nuevos campos de precio (`price_neto`, `price_sale`, `tax_amount`) y descuentos (`discount`, `discount_amount`).
```

## Squash Merge Analysis (MANDATORY)

When you squash merge a branch with multiple commits containing breaking changes, DO NOT literally copy breaking changes from each individual commit. You must **analyze the FINAL state of the API** after all commits, because intermediate changes may invalidate, transform, or contradict each other.

**Process:**

1. **Analyze the FINAL diff**: `git diff <base-commit> HEAD` — compare state before branch vs. final state.
2. **Identify complete transformations**: if a field was deleted in one commit and replaced in another, that's ONE replacement, not two separate changes.
3. **Ignore intermediate changes**: only final state matters. Changes that were modified or reverted in later commits are not final breaking changes.
4. **Document final state**: what exists now vs. what existed before the branch.

### Example 1: Deletion + Replacement = Replacement

```txt
Commit 1: Elimina `payment_data` del modelo Order
Commit 2: Agrega `payment_link` como campo separado en la respuesta
```

❌ **Incorrect** (blind consolidation):
```txt
BREAKING CHANGE: se elimina `payment_data` y se agrega `payment_link`.
Pasos de migración:
1. Eliminar el uso de `payment_data`.
2. Agregar el uso de `payment_link`.
```

✅ **Correct** (analyze final state):
```txt
BREAKING CHANGE: el campo `payment_data` se reemplaza por `payment_link` en la respuesta de órdenes.
Pasos de migración:
1. En `GET /orders/` y `GET /orders/{order_id}/`: reemplazar la lectura de `payment_data.link` por `payment_link`.
```

### Example 2: Chained Rename = Single Rename

```txt
Commit 1: Renombra `subtotal` → `base_amount`
Commit 2: Renombra `base_amount` → `total_excluding_taxes`
```

❌ **Incorrect** (add both renames):
```txt
BREAKING CHANGE: `subtotal` se renombra a `base_amount` y luego `base_amount` se renombra a `total_excluding_taxes`.
Pasos de migración:
1. Renombrar `subtotal` a `base_amount`.
2. Renombrar `base_amount` a `total_excluding_taxes`.
```

✅ **Correct** (analyze final state):
```txt
BREAKING CHANGE: el campo `subtotal` se renombra a `total_excluding_taxes` en la respuesta de órdenes.
Pasos de migración:
1. En `GET /orders/` y `GET /orders/{order_id}/`: renombrar `subtotal` a `total_excluding_taxes`.
```

### Example 3: Contradictory Change = Final State

```txt
Commit 1: Cambia `customer_data` de `nullable=True` a `nullable=False`
Commit 2: Agrega validación que requiere `customer_data.email`
```

❌ **Incorrect** (treat as two separate changes):
```txt
BREAKING CHANGE: `customer_data` pasa de nullable a non-nullable, y ahora requiere `email`.
Pasos de migración:
1. Asegurar que `customer_data` no sea null.
2. Asegurar que `customer_data.email` esté presente.
```

✅ **Correct** (analyze final state):
```txt
BREAKING CHANGE: el campo `customer_data` en órdenes pasa de ser opcional a obligatorio y requiere el campo `email`.
Pasos de migración:
1. En `POST /orders/`: asegurar que el payload incluya `customer_data` con al menos el campo `email`.
2. En `GET /orders/` y `GET /orders/{order_id}/`: eliminar validaciones de nullidad para `customer_data`.
```

**Decisive rule for squash merge:** DO NOT review individual commit messages. Run `git diff <base-commit> HEAD`, analyze that final diff, and document breaking changes EXCLUSIVELY based on it.
