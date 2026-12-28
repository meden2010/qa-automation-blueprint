# Flujo QA Asistido por IA con Control Humano (3 Checkpoints)

> Muestra de metodología correspondiente al servicio **#5 (Flujo QA asistido por IA con Control Humano)**.

## Principio de diseño
La IA acelera el análisis de documentación, la generación de borradores de casos y el scaffolding de Page Objects, pero **el criterio de riesgo, la priorización y la aprobación final siempre son humanos**.

```text
[Épica / PRD / PR]
        │
        ▼
  1. Análisis de contexto y matriz de riesgos (IA)
        │
  🛑 CHECKPOINT HUMANO #1 — Validar alcance, riesgos P0 y supuestos
        │
        ▼
  2. Diseño de casos ISTQB (BVA, equivalencia, RBAC) y trazabilidad
        │
  🛑 CHECKPOINT HUMANO #2 — Revisar casos antes de subir a TestOps (Qase)
        │
        ▼
  3. Generación en paralelo:
     ├── Unit tests (Vitest)
     ├── E2E POM (Playwright)
     ├── API smoke (Bruno)
     └── Performance (k6)
        │
  🛑 CHECKPOINT HUMANO #3 — Revisión de PR (Guardian + QA) y reporte Grimoir
```

## Reglas de calidad obligatorias
- **Cero secretos o datos reales de clientes** en prompts o fixtures.
- **Selectores resilientes:** prioridad `getByTestId` / `getByRole` / `getByLabel`, nunca XPath frágil ni selectores CSS acoplados a estilos.
- **Aislamiento total:** cada test reinicia o crea sus propios datos deterministas.
