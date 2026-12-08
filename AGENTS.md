# AGENTS.md — ECV frontend

Proyecto académico de Ingeniería Informática, orientación cardiovascular. Prioridad: conservar lo que funciona, corregir defectos con cambios mínimos y dejar evidencia reproducible.

- El código actual, migraciones, rutas y tests son fuente de verdad sobre implementación; `docs/ecv-modulos.md` describe el diseño histórico, no una auditoría. Si difieren, informar y no restaurar comportamiento antiguo automáticamente. Solicitar aclaración si cambia una regla de negocio.
- Revisar git status y archivos pertinentes antes de editar. No revertir cambios ajenos, reescribir arquitectura, cambiar dependencias principales ni introducir servicios pagos sin autorización. Mantener UTF-8, convenciones existentes y mensajes en español.
- No leer/imprimir secretos innecesarios; nunca versionar .env, tokens, contraseñas SMTP ni datos de pacientes. No ejecutar migrate:fresh, truncate, seeds destructivos, pruebas sobre BD real, commit, push o deploy sin permiso. Usar datos ficticios y entorno aislado.
- Cada cambio debe preservar permisos por rol y propiedad, compatibilidad API y manejo de fallos. La IA no es diagnóstico; no inventar resultados clínicos ni evidencia de tesis.
- Utilizar las skills pertinentes en `.agents/skills/`. Consultar el contrato funcional para cambios de módulo. Usar `$ecv-verificacion` al terminar cambios de código y `$ecv-documentacion` para documentación o evidencia.
- Entregar resumen, archivos cambiados, decisiones, pruebas realmente ejecutadas con resultado, pruebas pendientes y riesgos. Para un cambio cruzado, identificar contrato y coordinación con el otro repositorio; no simular que se editó un repo inaccesible.
- Para cambios cruzados que deban reflejarse en la tesis, actualizar el resumen compartido en `../ecv-backend/docs/tesis/09_RESUMEN_PARA_LA_TESIS.md`.

## Frontend
React/Vite, Axios, Tailwind, mapa React Leaflet según historial; confirmar package.json. Arranque `npm run dev`, build `npm run build`. Inspeccionar router, AuthContext, cliente Axios, páginas y componentes existentes. Reutilizar AppLayout, Alert, Loader, Confirm y ExpandableText si existen. No confiar en UI como autorización: tratar 401/403/422/409/5xx conforme a contrato. Mantener accesibilidad, responsive, UTF-8, estados de carga/error/vacío, confirmación de eliminación y prevenir envíos dobles. No exponer secretos en VITE_* ni renderizar HTML de IA/foro sin sanitización. Usar `$ecv-acceso`, `$ecv-agenda`, `$ecv-ia`, `$ecv-foro` según tarea.
