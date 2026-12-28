# Plan de Pruebas, Matriz de Riesgos y Casos ISTQB — ShipFlow Demo

> Muestra de entregable correspondiente al servicio **#1 (QA Manual, Pruebas Exploratorias y Reporte de Hallazgos)**.

## 1. Alcance y Estrategia Basada en Riesgo

| Módulo / Flujo | Riesgo de Negocio | Prioridad | Técnica ISTQB | Cobertura Automatizada |
|---|---|---|---|---|
| Cotización de envío (`weightKg`, descuento >=500 kg, Express 1.35×) | Alto (impacto financiero directo) | P0 | Partición de Equivalencia + Valores Límite (BVA) | Vitest (`tests/unit/pricing.test.ts`) + Playwright |
| Control de acceso por rol (`admin` vs `viewer`) | Crítico (OWASP A01 Broken Access Control) | P0 | Tablas de Decisión | Playwright UI/API + Bruno (`04-rbac-forbidden.bru`) |
| Creación, búsqueda y borrado de órdenes | Alto (operación diaria) | P1 | Transición de Estados + Smoke | Playwright (`orders.spec.ts`) + Bruno |
| Latencia y estabilidad bajo carga en `/api/orders` | Medio | P2 | Pruebas de Rendimiento (Smoke/Load) | k6 (`tests/perf/k6/smoke.js`, `load.js`) |

## 2. Diseño de Casos ISTQB (Valores Límite — Cotización)

| ID | Partición / Frontera | Entrada (`weightKg`, `express`) | Resultado Esperado |
|---|---|---|---|
| TC-QUOTE-01 | Límite inferior inválido | `0`, `false` | Error de validación (`RangeError` / HTTP 400) |
| TC-QUOTE-02 | Debajo del descuento por volumen | `499.99`, `false` | `$2,249.96` (sin descuento) |
| TC-QUOTE-03 | Frontera exacta de descuento (10%) | `500`, `false` | `$2,025.00` (`500 × 4.5 × 0.9`) |
| TC-QUOTE-04 | Descuento + multiplicador Express | `500`, `true` | `$2,733.75` (`2025 × 1.35`) |
| TC-QUOTE-05 | Límite superior válido | `10000`, `false` | `$40,500.00` |
| TC-QUOTE-06 | Límite superior inválido | `10000.01`, `false` | Error de validación (`RangeError` / HTTP 400) |

## 3. Ejemplo de Reporte de Defecto (Reproducible)

- **ID:** `BUG-DEMO-01` · **Severidad:** High · **Prioridad:** P1
- **Título:** Usuario `viewer` puede enviar `POST /api/orders` si omite controles de UI
- **Ambiente:** ShipFlow Demo v1.0 · Node 22 · `http://127.0.0.1:4321`
- **Pasos para reproducir:**
  1. Autenticarse como `viewer@shipflow.demo` y obtener el token Bearer.
  2. Ejecutar `POST /api/orders` con payload válido usando el token de `viewer`.
- **Resultado esperado:** HTTP `403 Forbidden` sin persistir la orden.
- **Evidencia automatizada:** Verificado continuamente en `tests/e2e/specs/rbac-security.spec.ts` y `tests/api/bruno/04-rbac-forbidden.bru`.
