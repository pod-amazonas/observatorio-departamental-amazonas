# Panel administrativo: entidades aportantes (propuesta de migración)

El panel `V20_FORMULARIO_BORRADORES/admin_borradores_v20.html` ya guarda en Supabase el avance, las actividades y
varios documentos de evidencia por reporte (tablas existentes `pod_reportes` y `pod_evidencias`).

Para guardar las **entidades aportantes** se necesita una tabla nueva. Mientras no exista, el panel avisa
que las entidades no se guardaron y conserva el resto del reporte.

**Esta migración no está aplicada.** Según `AGENTS.md`, todo cambio en la base de datos va en una migración,
se prueba primero en el entorno de pruebas (nunca en producción) y requiere revisión humana antes de aplicarse.

Archivo propuesto: `migracion_pod_aportantes.sql`.

## Cómo se calcula el porcentaje en el panel

- La meta del indicador del POD, en su unidad de medida, es el 100 %.
- Avance = valor alcanzado acumulado ÷ meta × 100, con un máximo de 100 %.
- El panel guarda el porcentaje en `pod_reportes.avance_acumulado`. La meta, la unidad y el valor alcanzado
  se guardan en `observaciones`, en una línea que empieza por `[Cálculo del avance]`.
