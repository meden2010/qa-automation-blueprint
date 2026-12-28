# QA Automation Blueprint — SDET Showcase

Repositorio demostrativo **100% autocontenido** que muestra mi arquitectura real de ingeniería de calidad (QA Automation / SDET) aplicada sobre una aplicación demo determinista (**ShipFlow**), sin exponer código ni datos de clientes privados.

## Mapeo 1:1 con los servicios del portafolio

| Servicio | Implementación en este repositorio | Estado |
|---|---|---|
| **1. QA Manual & Exploratorio** | Plan de pruebas, matriz de riesgos, casos ISTQB y reporte de bug ([`docs/qa-artifacts/test-plan-and-istqb-cases.md`](./docs/qa-artifacts/test-plan-and-istqb-cases.md)) | ✅ Listo |
| **2. Arquitectura QA & E2E desde cero** | `tests/e2e/` (**Playwright + Page Object Model + Fixtures + Tags** `@smoke`/`@regression`) + `tests/api/bruno/` (**Bruno API**) + [`Dockerfile`](./Dockerfile) + [CI](./.github/workflows/ci.yml) | ✅ Listo |
| **3. Shift-Left & Validación de PRs** | `tests/unit/` (**Vitest** con Partición de Equivalencia y Valores Límite) + [`.guardian.yml`](./.guardian.yml) (**Guardian** GitHub App) | ✅ Listo |
| **4. Performance Backend & Web** | Scripts **k6** (`tests/perf/k6/smoke.js`, `load.js`) con *thresholds* estrictos en CI | ✅ Listo |
| **5. Flujo QA asistido por IA** | Arquitectura genérica con 3 checkpoints humanos ([`docs/ai-qa-workflow.md`](./docs/ai-qa-workflow.md)) | ✅ Listo |
| **6. Auditoría QA, Datos & Seguridad** | `tests/e2e/specs/rbac-security.spec.ts` (pruebas **RBAC / OWASP** en UI y API) + [`docs/qa-audit-checklist.md`](./docs/qa-audit-checklist.md) | ✅ Listo |
| **Reporte Unificado** | **Grimoir** consolidando Playwright + Vitest + k6 en un único HTML navegable publicado en GitHub Pages | ✅ Listo |

---

## Arquitectura del Page Object Model (Playwright)

```text
demo-app/
├── pricing.mjs                  # Reglas puras de negocio (cotización y validación)
└── server.mjs                   # App web + API REST con roles RBAC (admin / viewer)

tests/
├── unit/
│   └── pricing.test.ts          # Vitest: ISTQB Equivalence Partitioning & BVA
└── e2e/
    ├── pages/
    │   ├── BasePage.ts          # Abstracción base de navegación
    │   ├── LoginPage.ts         # POM de autenticación y alertas accesibles
    │   └── OrdersPage.ts        # POM de tabla, filtros, creación y borrado
    ├── fixtures/
    │   └── auth.fixture.ts      # Reset determinista + sesiones pre-autenticadas (admin/viewer)
    └── specs/
        ├── auth.spec.ts         # @smoke: login/logout y credenciales inválidas
        ├── orders.spec.ts       # @smoke @regression: CRUD, cálculo y filtros
        └── rbac-security.spec.ts # @security @regression: control de acceso UI + API (401/403)
```

## Ejecución local

```bash
# Instalar dependencias y navegador de Playwright
npm install
npx playwright install chromium

# Verificación de tipos TypeScript
npm run typecheck

# Pruebas unitarias (Shift-Left — Vitest)
npm run test:unit

# Suite E2E completa (Playwright levanta demo-app automáticamente)
npm run test:e2e

# Filtros por etiqueta
npm run test:smoke
npm run test:security
```

## Revisión automática de PRs

El repositorio incluye [`.guardian.yml`](./.guardian.yml) configurado para la GitHub App de [Guardian](https://github.com/meden2010/guardian).
