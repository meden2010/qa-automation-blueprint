# Checklist de Auditoría QA, Flakiness e Integridad

> Muestra de entregable correspondiente al servicio **#6 (Auditoría QA, Datos & Integraciones Críticas)**.

## 1. Diagnóstico de Flakiness en Suites E2E
- [ ] ¿Existen `waitForTimeout()` arbitrarios en lugar de web-first assertions (`expect(locator).toBeVisible()`)?
- [ ] ¿Los tests comparten estado mutable sin limpieza determinista (`/api/test/reset` o fixtures aislados)?
- [ ] ¿Están habilitados `trace: 'on-first-retry'` y `screenshot: 'only-on-failure'` para diagnóstico rápido en CI?
- [ ] ¿Los selectores dependen de clases CSS volátiles en lugar de `data-testid` o roles ARIA?

## 2. Integridad de Contratos, Datos y Seguridad (OWASP)
- [ ] ¿Las reglas de cálculo críticas están cubiertas por pruebas unitarias rápidas (Shift-Left) antes de E2E?
- [ ] ¿Todos los endpoints protegidos rechazan llamadas sin token (`401`) y roles sin permiso (`403`) tanto en UI como en API?
- [ ] ¿Los payloads inválidos (tipos incorrectos, límites excedidos) devuelven `400` con mensajes claros sin caer en `500`?

## 3. Salud del Pipeline CI/CD
- [ ] ¿El tiempo total de feedback en PR (typecheck + unit + API smoke) se mantiene por debajo de 3 minutos?
- [ ] ¿Los resultados de múltiples motores (Playwright, Vitest, k6) se consolidan en un único artefacto auditable (**Grimoir**)?
