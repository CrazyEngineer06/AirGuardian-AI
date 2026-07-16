---
name: Orval z.looseObject Zod v3 incompatibility
description: When Orval generates z.looseObject which doesn't exist in Zod v3, and how to fix it
---

## Rule
`type: object` with NO explicit `properties` in an OpenAPI schema causes Orval v8 to generate `z.looseObject({})`, which is a Zod v4 API. The workspace uses Zod v3 (3.25.x) which has no `looseObject`. This causes `typecheck:libs` to fail after codegen.

**Why:** Orval v8 added Zod v4 support and generates looseObject for freeform/passthrough objects. The workspace is pinned to Zod v3 in `pnpm-workspace.yaml`.

**How to apply:** Any OpenAPI schema with `type: object` and no `properties` must have at least one explicit property defined. For Record<string, T> use `additionalProperties: { type: T }` — Orval generates `z.record(z.string(), z.T())` which IS compatible with Zod v3.

## Example fix
```yaml
# BAD - generates z.looseObject({})
pollutant_signals:
  type: object

# GOOD - generates z.object({...}) compatible with Zod v3
pollutant_signals:
  type: object
  properties:
    pm25: { type: ["number", "null"] }
    pm10: { type: ["number", "null"] }
```
